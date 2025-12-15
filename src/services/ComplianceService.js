// src/services/ComplianceService.js
import { logger } from '../utils/logger';
import { errorHandler } from '../utils/errorHandler';
import { api, API_ENDPOINTS } from '../utils/api';

export class ComplianceService {
    static async checkHIPAACompliance(dataContext = {}) {
        try {
            const response = await api.post('/api/compliance/hipaa/check', {
                dataContext,
                timestamp: new Date().toISOString()
            });

            return {
                success: true,
                compliant: response.compliant,
                violations: response.violations || [],
                score: response.score || 0,
                recommendations: response.recommendations || []
            };
        } catch (error) {
            logger.error('HIPAA compliance check failed', error);
            return errorHandler.handleError(error, 'HIPAA Compliance Check');
        }
    }

    static async checkGDPRCompliance(dataContext = {}) {
        try {
            const response = await api.post('/api/compliance/gdpr/check', {
                dataContext,
                timestamp: new Date().toISOString()
            });

            return {
                success: true,
                compliant: response.compliant,
                violations: response.violations || [],
                score: response.score || 0,
                requirements: response.requirements || []
            };
        } catch (error) {
            logger.error('GDPR compliance check failed', error);
            return errorHandler.handleError(error, 'GDPR Compliance Check');
        }
    }

    static async checkSOC2Compliance() {
        try {
            const response = await api.get('/api/compliance/soc2/status');
            
            return {
                success: true,
                status: response.status,
                controls: response.controls || [],
                lastAudit: response.lastAudit,
                nextAudit: response.nextAudit
            };
        } catch (error) {
            logger.error('SOC2 compliance check failed', error);
            return errorHandler.handleError(error, 'SOC2 Compliance Check');
        }
    }

    static async generateAuditReport(reportType = 'monthly', options = {}) {
        try {
            const response = await api.post(API_ENDPOINTS.AUDIT.GENERATE, {
                type: reportType,
                period: options.period || {
                    start: this.getStartOfMonth(),
                    end: new Date().toISOString()
                },
                format: options.format || 'pdf',
                include: options.include || ['summary', 'details', 'recommendations']
            });

            logger.securityEvent('audit_report_generated', {
                reportType,
                reportId: response.reportId,
                timestamp: new Date().toISOString()
            });

            return {
                success: true,
                reportId: response.reportId,
                downloadUrl: response.downloadUrl,
                size: response.size,
                generatedAt: response.generatedAt
            };
        } catch (error) {
            logger.error('Audit report generation failed', error);
            return errorHandler.handleError(error, 'Generate Audit Report');
        }
    }

    static async getAuditReports(filters = {}) {
        try {
            const response = await api.get(API_ENDPOINTS.AUDIT.REPORTS, {
                params: {
                    type: filters.type,
                    status: filters.status,
                    dateFrom: filters.dateFrom,
                    dateTo: filters.dateTo,
                    ...filters
                }
            });

            return {
                success: true,
                reports: response.data || [],
                total: response.total || 0
            };
        } catch (error) {
            logger.error('Failed to fetch audit reports', error);
            return errorHandler.handleError(error, 'Get Audit Reports');
        }
    }

    static async scheduleAudit(auditData) {
        try {
            const response = await api.post('/api/compliance/audits/schedule', {
                ...auditData,
                scheduledBy: 'system', // Would be actual user in real app
                scheduledAt: new Date().toISOString()
            });

            return {
                success: true,
                auditId: response.auditId,
                scheduledFor: response.scheduledFor,
                auditors: response.auditors,
                scope: response.scope
            };
        } catch (error) {
            logger.error('Audit scheduling failed', error);
            return errorHandler.handleError(error, 'Schedule Audit');
        }
    }

    static async getDataProtectionImpactAssessment(dataContext) {
        try {
            const response = await api.post('/api/compliance/dpia', {
                dataContext,
                assessmentDate: new Date().toISOString()
            });

            return {
                success: true,
                assessmentId: response.assessmentId,
                riskLevel: response.riskLevel,
                mitigations: response.mitigations || [],
                requirements: response.requirements || []
            };
        } catch (error) {
            logger.error('DPIA failed', error);
            return errorHandler.handleError(error, 'Data Protection Impact Assessment');
        }
    }

    static async checkDataSubjectRights(request) {
        try {
            const response = await api.post('/api/compliance/rights/check', {
                request,
                receivedAt: new Date().toISOString()
            });

            return {
                success: true,
                valid: response.valid,
                requirements: response.requirements || [],
                estimatedCompletion: response.estimatedCompletion
            };
        } catch (error) {
            logger.error('Data subject rights check failed', error);
            return errorHandler.handleError(error, 'Check Data Subject Rights');
        }
    }

    static async processDataSubjectRequest(requestId, action) {
        try {
            const response = await api.post(`/api/compliance/requests/${requestId}/process`, {
                action,
                processedAt: new Date().toISOString(),
                processor: 'system' // Would be actual user in real app
            });

            logger.securityEvent('data_subject_request_processed', {
                requestId,
                action,
                timestamp: new Date().toISOString()
            });

            return {
                success: true,
                request: response.request,
                actionsTaken: response.actionsTaken,
                recordsAffected: response.recordsAffected || 0
            };
        } catch (error) {
            logger.error('Data subject request processing failed', error);
            return errorHandler.handleError(error, 'Process Data Subject Request');
        }
    }

    static async getComplianceDashboard() {
        try {
            const response = await api.get('/api/compliance/dashboard');
            
            return {
                success: true,
                dashboard: response.dashboard || {},
                metrics: response.metrics || {},
                alerts: response.alerts || []
            };
        } catch (error) {
            logger.error('Failed to fetch compliance dashboard', error);
            return errorHandler.handleError(error, 'Get Compliance Dashboard');
        }
    }

    static async updateCompliancePolicy(policyId, updates) {
        try {
            const response = await api.put(`/api/compliance/policies/${policyId}`, updates);
            
            logger.securityEvent('compliance_policy_updated', {
                policyId,
                fields: Object.keys(updates),
                timestamp: new Date().toISOString()
            });

            return {
                success: true,
                policy: response.policy,
                version: response.version,
                effectiveDate: response.effectiveDate
            };
        } catch (error) {
            logger.error('Compliance policy update failed', error);
            return errorHandler.handleError(error, 'Update Compliance Policy');
        }
    }

    static async getRegulatoryUpdates(regulations = []) {
        try {
            const response = await api.get('/api/compliance/updates', {
                params: { regulations: regulations.join(',') }
            });

            return {
                success: true,
                updates: response.updates || [],
                lastChecked: response.lastChecked,
                nextCheck: response.nextCheck
            };
        } catch (error) {
            logger.error('Failed to fetch regulatory updates', error);
            return errorHandler.handleError(error, 'Get Regulatory Updates');
        }
    }

    static async conductRiskAssessment(scope = 'full') {
        try {
            const response = await api.post('/api/compliance/risk-assessment', {
                scope,
                conductedAt: new Date().toISOString()
            });

            return {
                success: true,
                assessmentId: response.assessmentId,
                risks: response.risks || [],
                overallRisk: response.overallRisk,
                recommendations: response.recommendations || []
            };
        } catch (error) {
            logger.error('Risk assessment failed', error);
            return errorHandler.handleError(error, 'Conduct Risk Assessment');
        }
    }

    static async getCertificationStatus() {
        try {
            const response = await api.get('/api/compliance/certifications');
            
            return {
                success: true,
                certifications: response.certifications || {},
                expirationDates: response.expirationDates || {},
                renewalRequirements: response.renewalRequirements || []
            };
        } catch (error) {
            logger.error('Failed to fetch certification status', error);
            return errorHandler.handleError(error, 'Get Certification Status');
        }
    }

    static async logComplianceEvent(event) {
        try {
            const response = await api.post('/api/compliance/events/log', {
                ...event,
                timestamp: new Date().toISOString()
            });

            return { success: true, eventId: response.eventId };
        } catch (error) {
            logger.error('Failed to log compliance event', error);
            return { success: false, error: error.message };
        }
    }

    static getStartOfMonth() {
        const now = new Date();
        return new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
    }

    static validateDataRetentionPolicy(policy) {
        const errors = [];

        if (!policy.name) errors.push('Policy name is required');
        if (!policy.retentionPeriod) errors.push('Retention period is required');
        if (!policy.category) errors.push('Category is required');
        
        // Validate retention period
        if (policy.retentionPeriod) {
            const { value, unit } = policy.retentionPeriod;
            if (!value || value <= 0) errors.push('Retention value must be positive');
            
            const validUnits = ['days', 'weeks', 'months', 'years', 'permanent'];
            if (!validUnits.includes(unit)) {
                errors.push(`Retention unit must be one of: ${validUnits.join(', ')}`);
            }
        }

        // Validate disposal rules
        if (policy.disposalRules) {
            const validMethods = ['secure_erase', 'cryptographic_erase', 'physical_destruction'];
            if (!validMethods.includes(policy.disposalRules.method)) {
                errors.push(`Disposal method must be one of: ${validMethods.join(', ')}`);
            }
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }

    static calculateComplianceScore(checks) {
        const total = checks.length;
        const passed = checks.filter(check => check.passed).length;
        
        return total > 0 ? Math.round((passed / total) * 100) : 100;
    }
}

export default ComplianceService;