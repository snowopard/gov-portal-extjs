// src/utils/permissions.js
export const PERMISSIONS = {
    // Citizen Data
    VIEW_CITIZEN_DATA: 'view_citizen_data',
    EDIT_CITIZEN_DATA: 'edit_citizen_data',
    DELETE_CITIZEN_DATA: 'delete_citizen_data',
    EXPORT_CITIZEN_DATA: 'export_citizen_data',
    
    // Anonymization
    VIEW_RAW_DATA: 'view_raw_data',
    APPLY_ANONYMIZATION: 'apply_anonymization',
    CONFIGURE_ANONYMIZATION: 'configure_anonymization',
    
    // Access Requests
    VIEW_ACCESS_REQUESTS: 'view_access_requests',
    CREATE_ACCESS_REQUESTS: 'create_access_requests',
    APPROVE_ACCESS_REQUESTS: 'approve_access_requests',
    REJECT_ACCESS_REQUESTS: 'reject_access_requests',
    
    // Security
    VIEW_SECURITY_LOGS: 'view_security_logs',
    MANAGE_SECURITY_SETTINGS: 'manage_security_settings',
    VIEW_AUDIT_LOGS: 'view_audit_logs',
    
    // Policies
    VIEW_POLICIES: 'view_policies',
    CREATE_POLICIES: 'create_policies',
    EDIT_POLICIES: 'edit_policies',
    DELETE_POLICIES: 'delete_policies',
    EXECUTE_POLICIES: 'execute_policies',
    
    // System Administration
    MANAGE_USERS: 'manage_users',
    MANAGE_ROLES: 'manage_roles',
    VIEW_SYSTEM_LOGS: 'view_system_logs',
    CONFIGURE_SYSTEM: 'configure_system'
};

export const ROLES = {
    ADMIN: {
        name: 'Administrator',
        permissions: Object.values(PERMISSIONS)
    },
    DATA_OFFICER: {
        name: 'Data Officer',
        permissions: [
            PERMISSIONS.VIEW_CITIZEN_DATA,
            PERMISSIONS.EDIT_CITIZEN_DATA,
            PERMISSIONS.EXPORT_CITIZEN_DATA,
            PERMISSIONS.VIEW_RAW_DATA,
            PERMISSIONS.APPLY_ANONYMIZATION,
            PERMISSIONS.CONFIGURE_ANONYMIZATION,
            PERMISSIONS.VIEW_ACCESS_REQUESTS,
            PERMISSIONS.APPROVE_ACCESS_REQUESTS,
            PERMISSIONS.REJECT_ACCESS_REQUESTS,
            PERMISSIONS.VIEW_POLICIES,
            PERMISSIONS.EXECUTE_POLICIES
        ]
    },
    ANALYST: {
        name: 'Data Analyst',
        permissions: [
            PERMISSIONS.VIEW_CITIZEN_DATA,
            PERMISSIONS.EXPORT_CITIZEN_DATA,
            PERMISSIONS.CREATE_ACCESS_REQUESTS,
            PERMISSIONS.VIEW_POLICIES
        ]
    },
    AUDITOR: {
        name: 'Auditor',
        permissions: [
            PERMISSIONS.VIEW_SECURITY_LOGS,
            PERMISSIONS.VIEW_AUDIT_LOGS,
            PERMISSIONS.VIEW_SYSTEM_LOGS
        ]
    }
};

export const hasPermission = (user, permission) => {
    if (!user || !user.role) return false;
    
    // Admins have all permissions
    if (user.role === 'admin') return true;
    
    const role = ROLES[user.role.toUpperCase()];
    if (!role) return false;
    
    return role.permissions.includes(permission);
};

export const hasAnyPermission = (user, permissions) => {
    return permissions.some(permission => hasPermission(user, permission));
};

export const hasAllPermissions = (user, permissions) => {
    return permissions.every(permission => hasPermission(user, permission));
};

export const getRolePermissions = (roleName) => {
    const role = ROLES[roleName.toUpperCase()];
    return role ? role.permissions : [];
};

export const checkResourceAccess = (user, resource, action) => {
    const permissionMap = {
        citizen: {
            view: PERMISSIONS.VIEW_CITIZEN_DATA,
            edit: PERMISSIONS.EDIT_CITIZEN_DATA,
            delete: PERMISSIONS.DELETE_CITIZEN_DATA,
            export: PERMISSIONS.EXPORT_CITIZEN_DATA
        },
        anonymization: {
            view: PERMISSIONS.VIEW_RAW_DATA,
            apply: PERMISSIONS.APPLY_ANONYMIZATION,
            configure: PERMISSIONS.CONFIGURE_ANONYMIZATION
        },
        requests: {
            view: PERMISSIONS.VIEW_ACCESS_REQUESTS,
            create: PERMISSIONS.CREATE_ACCESS_REQUESTS,
            approve: PERMISSIONS.APPROVE_ACCESS_REQUESTS,
            reject: PERMISSIONS.REJECT_ACCESS_REQUESTS
        },
        security: {
            view: PERMISSIONS.VIEW_SECURITY_LOGS,
            manage: PERMISSIONS.MANAGE_SECURITY_SETTINGS
        },
        policies: {
            view: PERMISSIONS.VIEW_POLICIES,
            create: PERMISSIONS.CREATE_POLICIES,
            edit: PERMISSIONS.EDIT_POLICIES,
            delete: PERMISSIONS.DELETE_POLICIES,
            execute: PERMISSIONS.EXECUTE_POLICIES
        }
    };
    
    const permission = permissionMap[resource]?.[action];
    if (!permission) return false;
    
    return hasPermission(user, permission);
};