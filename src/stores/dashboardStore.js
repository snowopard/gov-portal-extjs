// src/stores/dashboardStore.js
export const dashboardStore = {
    getStore: () => ({
        data: [
            {
                id: 1,
                timestamp: '2024-01-15T14:30:00',
                user: 'admin_auditor',
                action: 'Data export approved for Healthcare Analytics',
                department: 'Healthcare Dept',
                status: 'completed'
            },
            {
                id: 2,
                timestamp: '2024-01-15T13:15:00',
                user: 'data_analyst_3',
                action: 'Anonymization batch completed - 50,000 records',
                department: 'Data Processing',
                status: 'completed'
            },
            {
                id: 3,
                timestamp: '2024-01-15T02:00:00',
                user: 'system_auto',
                action: 'Monthly retention policy executed - 120,450 records archived',
                department: 'System',
                status: 'completed'
            },
            {
                id: 4,
                timestamp: '2024-01-14T16:45:00',
                user: 'security_officer',
                action: 'Security audit completed - 0 critical findings',
                department: 'Security',
                status: 'completed'
            },
            {
                id: 5,
                timestamp: '2024-01-14T11:20:00',
                user: 'external_auditor',
                action: 'GDPR compliance check initiated',
                department: 'Compliance',
                status: 'processing'
            }
        ]
    }),

    getAuditStore: () => ({
        data: [
            {
                id: 1,
                timestamp: '2024-01-15 14:22:35',
                user: 'admin_auditor',
                action: 'Viewed sensitive citizen data',
                department: 'Audit Department',
                status: 'approved'
            },
            {
                id: 2,
                timestamp: '2024-01-15 14:15:10',
                user: 'data_scientist_7',
                action: 'Exported anonymized dataset',
                department: 'Research & Analytics',
                status: 'approved'
            },
            {
                id: 3,
                timestamp: '2024-01-15 13:45:22',
                user: 'system_admin',
                action: 'Modified retention policy POL-HEALTH-001',
                department: 'System Administration',
                status: 'pending'
            }
        ]
    })
};