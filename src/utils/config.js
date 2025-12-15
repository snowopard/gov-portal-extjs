// src/utils/config.js
export const APP_CONFIG = {
    // Application
    APP_NAME: 'GovSecure Data Portal',
    APP_VERSION: '2.4.1',
    ENVIRONMENT: process.env.NODE_ENV || 'development',
    
    // API Configuration
    API_BASE_URL: process.env.VITE_API_BASE_URL || 'https://api.govsecure.local',
    API_TIMEOUT: 30000,
    API_VERSION: 'v1',
    
    // Security
    SESSION_TIMEOUT: 15 * 60 * 1000, // 15 minutes
    SESSION_REFRESH_INTERVAL: 5 * 60 * 1000, // 5 minutes
    MAX_LOGIN_ATTEMPTS: 5,
    
    // Data
    MAX_RECORDS_PER_REQUEST: 1000000,
    MAX_EXPORT_SIZE: 100 * 1024 * 1024, // 100MB
    ANONYMIZATION_LEVELS: ['basic', 'advanced', 'strict'],
    
    // UI
    DEFAULT_PAGE_SIZE: 50,
    MAX_PAGE_SIZE: 1000,
    AUTO_REFRESH_INTERVAL: 30 * 1000, // 30 seconds
    TOAST_DURATION: 5000,
    
    // Compliance
    COMPLIANCE_STANDARDS: ['HIPAA', 'GDPR', 'SOC2', 'ISO27001'],
    AUDIT_RETENTION_DAYS: 365 * 10, // 10 years
    LOG_RETENTION_DAYS: 180,
    
    // Export
    EXPORT_FORMATS: ['json', 'csv', 'xml', 'pdf'],
    MAX_EXPORT_RECORDS: 500000,
    
    // Validation
    VALIDATION_RULES: {
        CITIZEN_ID: /^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/,
        NATIONAL_ID: /^[A-Z][0-9]{7}[A-Z]$/,
        EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        PHONE: /^[\+]?[1-9][\d]{0,15}$/
    }
};

export const FEATURE_FLAGS = {
    ENABLE_ZERO_TRUST: true,
    ENABLE_REAL_TIME_UPDATES: true,
    ENABLE_BULK_OPERATIONS: true,
    ENABLE_AUDIT_TRAIL: true,
    ENABLE_COMPLIANCE_CHECKS: true,
    ENABLE_DATA_EXPORT: true,
    ENABLE_ANONYMIZATION_PREVIEW: true,
    ENABLE_MULTI_TENANCY: true
};

export const SECURITY_CONFIG = {
    MIN_PASSWORD_LENGTH: 12,
    REQUIRE_MFA: true,
    SESSION_ENCRYPTION: true,
    DATA_ENCRYPTION: {
        AT_REST: 'AES-256-GCM',
        IN_TRANSIT: 'TLS 1.3'
    },
    CORS_ORIGINS: [
        'https://govsecure.local',
        'https://portal.govsecure.local'
    ]
};