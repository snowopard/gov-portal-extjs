// src/services/SecurityService.js
import { logger } from '../utils/logger';
import { errorHandler } from '../utils/errorHandler';
import { api, API_ENDPOINTS } from '../utils/api';

export class SecurityService {
    static async authenticate(credentials, deviceInfo = {}) {
        try {
            const response = await api.post(API_ENDPOINTS.AUTH.LOGIN, {
                ...credentials,
                deviceInfo: {
                    ...deviceInfo,
                    userAgent: navigator.userAgent,
                    screenResolution: `${window.screen.width}x${window.screen.height}`,
                    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
                }
            });

            if (response.success && response.data) {
                const { user, token, refreshToken, expiresIn } = response.data;
                
                logger.securityEvent('login_success', {
                    userId: user.id,
                    username: user.username,
                    timestamp: new Date().toISOString()
                });

                return {
                    success: true,
                    user,
                    token,
                    refreshToken,
                    expiresIn
                };
            } else {
                throw new Error(response.message || 'Authentication failed');
            }
        } catch (error) {
            logger.securityEvent('login_failed', {
                username: credentials.username,
                error: error.message,
                timestamp: new Date().toISOString()
            });

            return errorHandler.handleError(error, 'Authentication');
        }
    }

    static async logout() {
        try {
            await api.post(API_ENDPOINTS.AUTH.LOGOUT);
            
            logger.securityEvent('logout', {
                timestamp: new Date().toISOString()
            });

            return { success: true };
        } catch (error) {
            logger.error('Logout failed', error);
            return errorHandler.handleError(error, 'Logout');
        }
    }

    static async refreshToken(refreshToken) {
        try {
            const response = await api.post(API_ENDPOINTS.AUTH.REFRESH, { refreshToken });
            
            return {
                success: true,
                token: response.token,
                expiresIn: response.expiresIn
            };
        } catch (error) {
            logger.error('Token refresh failed', error);
            return errorHandler.handleError(error, 'Token Refresh');
        }
    }

    static async getAuthLogs(filters = {}, pagination = {}) {
        try {
            const response = await api.post(API_ENDPOINTS.SECURITY.LOGS, {
                filters: {
                    timeRange: filters.timeRange || '24h',
                    eventTypes: filters.eventTypes || [],
                    riskLevels: filters.riskLevels || [],
                    ...filters
                },
                pagination: {
                    page: pagination.page || 1,
                    pageSize: pagination.pageSize || 50,
                    sortBy: pagination.sortBy || 'timestamp',
                    sortOrder: pagination.sortOrder || 'desc'
                }
            });

            return {
                success: true,
                logs: response.data || [],
                total: response.total || 0,
                statistics: response.statistics || {}
            };
        } catch (error) {
            logger.error('Failed to fetch auth logs', error);
            return errorHandler.handleError(error, 'Get Auth Logs');
        }
    }

    static async getSecurityAlerts(filters = {}) {
        try {
            const response = await api.get(API_ENDPOINTS.SECURITY.ALERTS, {
                params: {
                    severity: filters.severity || 'high,medium',
                    status: filters.status || 'active',
                    timeRange: filters.timeRange || '24h',
                    ...filters
                }
            });

            return {
                success: true,
                alerts: response.data || [],
                summary: response.summary || {}
            };
        } catch (error) {
            logger.error('Failed to fetch security alerts', error);
            return errorHandler.handleError(error, 'Get Security Alerts');
        }
    }

    static async getDeviceList(filters = {}) {
        try {
            const response = await api.get(API_ENDPOINTS.SECURITY.DEVICES, {
                params: {
                    status: filters.status || 'active',
                    type: filters.type,
                    userId: filters.userId,
                    ...filters
                }
            });

            return {
                success: true,
                devices: response.data || [],
                statistics: response.statistics || {}
            };
        } catch (error) {
            logger.error('Failed to fetch devices', error);
            return errorHandler.handleError(error, 'Get Devices');
        }
    }

    static async registerDevice(deviceInfo) {
        try {
            const response = await api.post('/api/security/devices/register', deviceInfo);
            
            logger.securityEvent('device_registered', {
                deviceId: response.deviceId,
                deviceType: deviceInfo.type,
                timestamp: new Date().toISOString()
            });

            return {
                success: true,
                deviceId: response.deviceId,
                certificate: response.certificate
            };
        } catch (error) {
            logger.error('Device registration failed', { deviceInfo, error });
            return errorHandler.handleError(error, 'Register Device');
        }
    }

    static async revokeDevice(deviceId, reason = '') {
        try {
            await api.delete(`/api/security/devices/${deviceId}`, {
                data: { reason }
            });
            
            logger.securityEvent('device_revoked', {
                deviceId,
                reason,
                timestamp: new Date().toISOString()
            });

            return { success: true };
        } catch (error) {
            logger.error('Device revocation failed', { deviceId, error });
            return errorHandler.handleError(error, 'Revoke Device');
        }
    }

    static async checkAccess(user, resource, action, context = {}) {
        try {
            const response = await api.post('/api/security/check-access', {
                user,
                resource,
                action,
                context
            });

            return {
                success: true,
                allowed: response.allowed,
                reason: response.reason,
                conditions: response.conditions || []
            };
        } catch (error) {
            logger.error('Access check failed', { user, resource, action, error });
            return errorHandler.handleError(error, 'Access Check');
        }
    }

    static async auditAccess(resourceType, resourceId, action, details = {}) {
        try {
            const response = await api.post('/api/security/audit', {
                resourceType,
                resourceId,
                action,
                details: {
                    ...details,
                    timestamp: new Date().toISOString(),
                    userAgent: navigator.userAgent,
                    ipAddress: await this.getClientIP()
                }
            });

            return { success: true, auditId: response.auditId };
        } catch (error) {
            logger.error('Access audit failed', { resourceType, resourceId, action, error });
            // Don't throw error for audit failures to avoid breaking main flow
            return { success: false, error: error.message };
        }
    }

    static async getComplianceStatus() {
        try {
            const response = await api.get(API_ENDPOINTS.SECURITY.COMPLIANCE);
            
            return {
                success: true,
                compliance: response.data || {},
                lastAudit: response.lastAudit,
                nextAudit: response.nextAudit
            };
        } catch (error) {
            logger.error('Failed to fetch compliance status', error);
            return errorHandler.handleError(error, 'Get Compliance Status');
        }
    }

    static async runSecurityScan(scanType = 'vulnerability', options = {}) {
        try {
            const response = await api.post('/api/security/scan', {
                type: scanType,
                options: {
                    depth: options.depth || 'standard',
                    targets: options.targets || ['web', 'api', 'database'],
                    ...options
                }
            });

            return {
                success: true,
                scanId: response.scanId,
                estimatedDuration: response.estimatedDuration,
                progressUrl: response.progressUrl
            };
        } catch (error) {
            logger.error('Security scan failed', { scanType, error });
            return errorHandler.handleError(error, 'Security Scan');
        }
    }

    static async getScanResults(scanId) {
        try {
            const response = await api.get(`/api/security/scan/${scanId}/results`);
            
            return {
                success: true,
                results: response.results,
                vulnerabilities: response.vulnerabilities || [],
                recommendations: response.recommendations || []
            };
        } catch (error) {
            logger.error('Failed to get scan results', { scanId, error });
            return errorHandler.handleError(error, 'Get Scan Results');
        }
    }

    static async updateSecurityPolicy(policyId, updates) {
        try {
            const response = await api.put(`/api/security/policies/${policyId}`, updates);
            
            logger.securityEvent('security_policy_updated', {
                policyId,
                fields: Object.keys(updates),
                timestamp: new Date().toISOString()
            });

            return {
                success: true,
                policy: response.policy,
                affectedUsers: response.affectedUsers || 0
            };
        } catch (error) {
            logger.error('Security policy update failed', { policyId, error });
            return errorHandler.handleError(error, 'Update Security Policy');
        }
    }

    static async getThreatIntelligence(feedType = 'recent') {
        try {
            const response = await api.get('/api/security/threat-intel', {
                params: { feed: feedType }
            });

            return {
                success: true,
                threats: response.threats || [],
                updatedAt: response.updatedAt,
                source: response.source
            };
        } catch (error) {
            logger.error('Failed to fetch threat intelligence', error);
            return errorHandler.handleError(error, 'Get Threat Intelligence');
        }
    }

    static async analyzeBehavior(userId, timeframe = '7d') {
        try {
            const response = await api.get(`/api/security/behavior/${userId}`, {
                params: { timeframe }
            });

            return {
                success: true,
                behavior: response.behavior,
                anomalies: response.anomalies || [],
                riskScore: response.riskScore || 0
            };
        } catch (error) {
            logger.error('Behavior analysis failed', { userId, error });
            return errorHandler.handleError(error, 'Analyze Behavior');
        }
    }

    static async getClientIP() {
        try {
            // This would typically be handled by your backend
            // For demo purposes, return a mock IP
            return '192.168.1.100';
        } catch {
            return 'unknown';
        }
    }

    static generateSecurePassword(length = 16) {
        const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+-=[]{}|;:,.<>?';
        let password = '';
        
        // Ensure at least one of each required character type
        password += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)];
        password += 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)];
        password += '0123456789'[Math.floor(Math.random() * 10)];
        password += '!@#$%^&*()_+-=[]{}|;:,.<>?'[Math.floor(Math.random() * 32)];
        
        // Fill the rest randomly
        for (let i = 4; i < length; i++) {
            password += charset[Math.floor(Math.random() * charset.length)];
        }
        
        // Shuffle the password
        return password.split('').sort(() => Math.random() - 0.5).join('');
    }

    static validatePasswordStrength(password) {
        const checks = {
            length: password.length >= 12,
            lowercase: /[a-z]/.test(password),
            uppercase: /[A-Z]/.test(password),
            numbers: /\d/.test(password),
            special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password),
            noSequential: !/(abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz|012|123|234|345|456|567|678|789)/i.test(password),
            noRepeating: !/(.)\1\1/.test(password)
        };

        const score = Object.values(checks).filter(Boolean).length;
        const strength = score >= 6 ? 'strong' : score >= 4 ? 'medium' : 'weak';

        return {
            strength,
            score,
            checks,
            isValid: score >= 4
        };
    }
}

export default SecurityService;