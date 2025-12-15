// src/stores/securityStore.js
export const securityStore = {
    data: [
        {
            id: 'AUTH-78901',
            timestamp: '2024-01-15T14:22:35',
            user: 'admin_auditor',
            device: {
                type: 'Managed Laptop',
                id: 'GOV-LT-7890',
                os: 'Windows 11 Enterprise'
            },
            location: {
                ip: '10.50.100.45',
                geo: 'Singapore, Government Campus',
                vpn: 'GovNet Secure Tunnel'
            },
            authentication: {
                method: 'Multi-factor (Hardware Key + Biometric)',
                success: true,
                duration: '2.3s',
                riskScore: 'Low (15/100)'
            },
            session: {
                actions: ['Dashboard view', 'Export log', 'User audit'],
                timeout: '15 minutes'
            }
        },
        {
            id: 'AUTH-78902',
            timestamp: '2024-01-15T14:15:10',
            user: 'external_analyst_5',
            device: {
                type: 'Personal Device',
                id: 'UNMANAGED-MAC-123',
                os: 'macOS 14.2'
            },
            location: {
                ip: '203.0.113.25',
                geo: 'Remote (Home Office)',
                vpn: 'Citizen Access Gateway'
            },
            authentication: {
                method: 'Password + SMS OTP',
                success: true,
                duration: '8.7s',
                riskScore: 'Medium (45/100)'
            },
            session: {
                restrictions: ['Read-only access', 'No export', 'Limited datasets'],
                timeout: '5 minutes'
            }
        }
    ]
};