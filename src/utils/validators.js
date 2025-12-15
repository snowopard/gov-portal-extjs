// src/utils/validators.js
export const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
};

export const validatePassword = (password) => {
    // At least 8 characters, 1 uppercase, 1 lowercase, 1 number
    const re = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    return re.test(password);
};

export const validateNationalId = (id) => {
    // Simple validation - adjust based on country
    return id && id.length >= 8 && id.length <= 12;
};

export const validatePhone = (phone) => {
    // Basic phone validation
    const re = /^[\+]?[1-9][\d]{0,15}$/;
    return re.test(phone.replace(/[\s\-\(\)]/g, ''));
};

export const validateDateRange = (start, end) => {
    if (!start || !end) return false;
    const startDate = new Date(start);
    const endDate = new Date(end);
    return startDate <= endDate;
};

export const validateAccessRequest = (request) => {
    const errors = [];
    
    if (!request.purpose || request.purpose.length < 10) {
        errors.push('Purpose must be at least 10 characters');
    }
    
    if (!request.dataScope) {
        errors.push('Data scope is required');
    }
    
    if (!request.recordsRequested || request.recordsRequested <= 0) {
        errors.push('Number of records must be positive');
    }
    
    if (request.recordsRequested > 1000000) {
        errors.push('Cannot request more than 1,000,000 records at once');
    }
    
    return {
        isValid: errors.length === 0,
        errors
    };
};

export const validateRetentionPolicy = (policy) => {
    const errors = [];
    
    if (!policy.name || policy.name.length < 5) {
        errors.push('Policy name must be at least 5 characters');
    }
    
    if (!policy.retentionPeriod) {
        errors.push('Retention period is required');
    }
    
    if (!policy.category) {
        errors.push('Category is required');
    }
    
    return {
        isValid: errors.length === 0,
        errors
    };
};