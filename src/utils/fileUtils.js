// src/utils/fileUtils.js
export const downloadFile = (data, filename, type = 'text/plain') => {
    const blob = new Blob([data], { type });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Clean up
    window.URL.revokeObjectURL(url);
};

export const readFileAsText = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => resolve(event.target.result);
        reader.onerror = (error) => reject(error);
        reader.readAsText(file);
    });
};

export const readFileAsDataURL = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => resolve(event.target.result);
        reader.onerror = (error) => reject(error);
        reader.readAsDataURL(file);
    });
};

export const validateFileType = (file, allowedTypes) => {
    if (!allowedTypes || allowedTypes.length === 0) return true;
    
    const fileType = file.type || '';
    const fileName = file.name.toLowerCase();
    
    return allowedTypes.some(type => {
        if (type.startsWith('.')) {
            return fileName.endsWith(type);
        }
        return fileType.includes(type.replace('.', ''));
    });
};

export const validateFileSize = (file, maxSizeMB) => {
    if (!maxSizeMB) return true;
    
    const maxSizeBytes = maxSizeMB * 1024 * 1024;
    return file.size <= maxSizeBytes;
};

export const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const getFileExtension = (filename) => {
    return filename.slice((filename.lastIndexOf('.') - 1 >>> 0) + 2);
};

export const sanitizeFilename = (filename) => {
    return filename
        .replace(/[^a-z0-9.\-_]/gi, '_')
        .replace(/_{2,}/g, '_')
        .replace(/^_+|_+$/g, '');
};

export const createCSV = (data, headers = null) => {
    const csvRows = [];
    
    // Headers
    if (headers) {
        csvRows.push(headers.join(','));
    } else if (data.length > 0) {
        const headerRow = Object.keys(data[0]);
        csvRows.push(headerRow.join(','));
    }
    
    // Data rows
    data.forEach(row => {
        const values = Object.values(row).map(value => {
            if (value === null || value === undefined) return '';
            
            let stringValue = String(value);
            
            // Escape quotes and wrap in quotes if contains comma, quote, or newline
            if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
                stringValue = '"' + stringValue.replace(/"/g, '""') + '"';
            }
            
            return stringValue;
        });
        
        csvRows.push(values.join(','));
    });
    
    return csvRows.join('\n');
};

export const parseCSV = (csvText, hasHeaders = true) => {
    const lines = csvText.split('\n');
    const result = [];
    
    if (lines.length === 0) return result;
    
    const headers = hasHeaders 
        ? lines[0].split(',').map(h => h.trim())
        : lines[0].split(',').map((_, i) => `column_${i + 1}`);
    
    const startIndex = hasHeaders ? 1 : 0;
    
    for (let i = startIndex; i < lines.length; i++) {
        if (!lines[i].trim()) continue;
        
        const values = parseCSVLine(lines[i]);
        const row = {};
        
        headers.forEach((header, index) => {
            row[header] = values[index] !== undefined ? values[index].trim() : '';
        });
        
        result.push(row);
    }
    
    return result;
};

function parseCSVLine(line) {
    const values = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        const nextChar = line[i + 1];
        
        if (char === '"' && !inQuotes) {
            inQuotes = true;
        } else if (char === '"' && inQuotes && nextChar === '"') {
            current += '"';
            i++; // Skip next quote
        } else if (char === '"' && inQuotes) {
            inQuotes = false;
        } else if (char === ',' && !inQuotes) {
            values.push(current);
            current = '';
        } else {
            current += char;
        }
    }
    
    values.push(current);
    return values;
}

export const compressFile = async (file, quality = 0.8) => {
    return new Promise((resolve, reject) => {
        if (!file.type.startsWith('image/')) {
            resolve(file);
            return;
        }
        
        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                
                // Calculate new dimensions (max 1920px width)
                let width = img.width;
                let height = img.height;
                
                if (width > 1920) {
                    height = (height * 1920) / width;
                    width = 1920;
                }
                
                canvas.width = width;
                canvas.height = height;
                ctx.drawImage(img, 0, 0, width, height);
                
                canvas.toBlob(
                    (blob) => {
                        if (!blob) {
                            reject(new Error('Canvas to Blob conversion failed'));
                            return;
                        }
                        
                        const compressedFile = new File([blob], file.name, {
                            type: 'image/jpeg',
                            lastModified: Date.now()
                        });
                        
                        resolve(compressedFile);
                    },
                    'image/jpeg',
                    quality
                );
            };
            img.onerror = () => reject(new Error('Failed to load image'));
            img.src = event.target.result;
        };
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsDataURL(file);
    });
};