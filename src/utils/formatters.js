// src/utils/formatters.js
export const formatDate = (date, format = 'medium') => {
    const d = new Date(date);
    
    const formats = {
        short: d.toLocaleDateString(),
        medium: d.toLocaleDateString([], { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
        }),
        long: d.toLocaleDateString([], { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            weekday: 'long'
        }),
        datetime: d.toLocaleString([], { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    };
    
    return formats[format] || d.toISOString().split('T')[0];
};

export const formatNumber = (number) => {
    if (number >= 1000000) {
        return (number / 1000000).toFixed(1) + 'M';
    }
    if (number >= 1000) {
        return (number / 1000).toFixed(1) + 'K';
    }
    return number.toString();
};

export const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const maskSensitiveData = (data, type = 'ssn') => {
    const masks = {
        ssn: (value) => value.replace(/.(?=.{4})/g, '*'),
        phone: (value) => value.replace(/.(?=.{4})/g, '*'),
        email: (value) => {
            const [local, domain] = value.split('@');
            return local.charAt(0) + '***' + '@' + domain;
        },
        address: (value) => value.replace(/\d+/g, '***')
    };
    
    const maskFunc = masks[type] || ((v) => v);
    return maskFunc(data);
};

export const calculateRiskScore = (factors) => {
    let score = 0;
    
    factors.forEach(factor => {
        switch(factor.type) {
            case 'device':
                if (factor.value === 'unmanaged') score += 30;
                if (factor.value === 'unknown') score += 50;
                break;
            case 'location':
                if (factor.value === 'unusual') score += 25;
                break;
            case 'time':
                if (factor.value === 'off-hours') score += 15;
                break;
            case 'behavior':
                if (factor.value === 'unusual') score += 35;
                break;
        }
    });
    
    return Math.min(Math.max(score, 0), 100);
};