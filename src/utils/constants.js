// src/utils/constants.js
export const SECURITY_LEVELS = {
    PUBLIC: 'public',
    INTERNAL: 'internal',
    CONFIDENTIAL: 'confidential',
    SECRET: 'secret',
    TOP_SECRET: 'top-secret'
};

export const ACCESS_LEVELS = {
    READ: 'read',
    WRITE: 'write',
    DELETE: 'delete',
    EXPORT: 'export',
    ADMIN: 'admin'
};

export const ANONYMIZATION_LEVELS = {
    BASIC: 'basic',
    ADVANCED: 'advanced',
    STRICT: 'strict'
};

export const REQUEST_STATUS = {
    PENDING: 'pending',
    APPROVED: 'approved',
    REJECTED: 'rejected',
    UNDER_REVIEW: 'under-review',
    COMPLETED: 'completed'
};

export const POLICY_STATUS = {
    DRAFT: 'draft',
    ACTIVE: 'active',
    INACTIVE: 'inactive',
    ARCHIVED: 'archived'
};

export const COMPLIANCE_STANDARDS = {
    HIPAA: 'hipaa',
    GDPR: 'gdpr',
    SOC2: 'soc2',
    ISO27001: 'iso27001',
    FEDRAMP: 'fedramp'
};

export const COLORS = {
    PRIMARY: '#003366',
    SECONDARY: '#004080',
    ACCENT: '#0066cc',
    SUCCESS: '#2e8540',
    WARNING: '#fdb81e',
    DANGER: '#cd2026',
    INFO: '#17a2b8'
};

export const API_ENDPOINTS = {
    AUTH: '/api/auth',
    CITIZEN_DATA: '/api/citizen-data',
    ACCESS_REQUESTS: '/api/access-requests',
    AUDIT_LOGS: '/api/audit-logs',
    POLICIES: '/api/policies',
    COMPLIANCE: '/api/compliance',
    SECURITY: '/api/security'
};