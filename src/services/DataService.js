// src/services/DataService.js
import { logger } from '../utils/logger';
import { errorHandler } from '../utils/errorHandler';
import { api, API_ENDPOINTS } from '../utils/api';

export class DataService {
    static async searchCitizens(filters = {}, pagination = {}) {
        try {
            const response = await api.post(API_ENDPOINTS.CITIZEN.SEARCH, {
                filters,
                pagination: {
                    page: pagination.page || 1,
                    pageSize: pagination.pageSize || 50,
                    sortBy: pagination.sortBy || 'lastUpdated',
                    sortOrder: pagination.sortOrder || 'desc'
                }
            });

            logger.info('Citizen search completed', {
                filterCount: Object.keys(filters).length,
                resultCount: response.data?.length || 0
            });

            return {
                success: true,
                data: response.data || [],
                total: response.total || 0,
                page: response.page || 1,
                pageSize: response.pageSize || 50
            };
        } catch (error) {
            logger.error('Citizen search failed', error);
            return errorHandler.handleError(error, 'Citizen Search');
        }
    }

    static async getCitizenDetails(citizenId, includeSensitive = false) {
        try {
            const response = await api.get(`${API_ENDPOINTS.CITIZEN.DETAIL.replace(':id', citizenId)}`, {
                params: { includeSensitive }
            });

            logger.securityEvent('citizen_data_access', {
                citizenId,
                includeSensitive,
                timestamp: new Date().toISOString()
            });

            return {
                success: true,
                data: response.data
            };
        } catch (error) {
            logger.error('Failed to fetch citizen details', { citizenId, error });
            return errorHandler.handleError(error, 'Get Citizen Details');
        }
    }

    static async updateCitizen(citizenId, updates) {
        try {
            const response = await api.put(
                `${API_ENDPOINTS.CITIZEN.DETAIL.replace(':id', citizenId)}`,
                updates
            );

            logger.securityEvent('citizen_data_update', {
                citizenId,
                fields: Object.keys(updates),
                timestamp: new Date().toISOString()
            });

            return {
                success: true,
                data: response.data,
                message: 'Citizen record updated successfully'
            };
        } catch (error) {
            logger.error('Failed to update citizen', { citizenId, error });
            return errorHandler.handleError(error, 'Update Citizen');
        }
    }

    static async anonymizeCitizenData(citizenId, level = 'advanced') {
        try {
            const response = await api.post(API_ENDPOINTS.ANONYMIZATION.PROCESS, {
                citizenIds: [citizenId],
                level,
                includePreview: true
            });

            logger.securityEvent('data_anonymization', {
                citizenId,
                level,
                timestamp: new Date().toISOString()
            });

            return {
                success: true,
                data: response.data,
                preview: response.preview,
                statistics: response.statistics
            };
        } catch (error) {
            logger.error('Failed to anonymize citizen data', { citizenId, error });
            return errorHandler.handleError(error, 'Anonymize Citizen Data');
        }
    }

    static async batchAnonymize(citizenIds, level = 'advanced', options = {}) {
        try {
            const response = await api.post(API_ENDPOINTS.ANONYMIZATION.BATCH, {
                citizenIds,
                level,
                options: {
                    notifyOnCompletion: options.notify || true,
                    generateReport: options.report || true,
                    ...options
                }
            });

            logger.securityEvent('batch_anonymization', {
                recordCount: citizenIds.length,
                level,
                batchId: response.batchId,
                timestamp: new Date().toISOString()
            });

            return {
                success: true,
                batchId: response.batchId,
                estimatedCompletion: response.estimatedCompletion,
                progressUrl: response.progressUrl
            };
        } catch (error) {
            logger.error('Batch anonymization failed', { count: citizenIds.length, error });
            return errorHandler.handleError(error, 'Batch Anonymization');
        }
    }

    static async getAnonymizationStatus(batchId) {
        try {
            const response = await api.get(
                API_ENDPOINTS.ANONYMIZATION.STATUS.replace(':id', batchId)
            );

            return {
                success: true,
                status: response.status,
                progress: response.progress,
                processed: response.processed,
                total: response.total,
                errors: response.errors || [],
                resultUrl: response.resultUrl
            };
        } catch (error) {
            logger.error('Failed to get anonymization status', { batchId, error });
            return errorHandler.handleError(error, 'Get Anonymization Status');
        }
    }

    static async exportData(filters, format = 'json', options = {}) {
        try {
            const response = await api.post(API_ENDPOINTS.CITIZEN.EXPORT, {
                filters,
                format,
                options: {
                    includeMetadata: options.metadata !== false,
                    compress: options.compress || true,
                    encryption: options.encryption || true,
                    ...options
                }
            });

            logger.securityEvent('data_export', {
                format,
                filterCount: Object.keys(filters).length,
                exportId: response.exportId,
                timestamp: new Date().toISOString()
            });

            return {
                success: true,
                exportId: response.exportId,
                downloadUrl: response.downloadUrl,
                size: response.size,
                expiresAt: response.expiresAt
            };
        } catch (error) {
            logger.error('Data export failed', { format, error });
            return errorHandler.handleError(error, 'Data Export');
        }
    }

    static async getSystemStats(timeRange = '30d') {
        try {
            const response = await api.get(API_ENDPOINTS.CITIZEN.STATS, {
                params: { timeRange }
            });

            return {
                success: true,
                stats: response.data,
                timestamp: new Date().toISOString()
            };
        } catch (error) {
            logger.error('Failed to get system stats', { timeRange, error });
            return errorHandler.handleError(error, 'Get System Stats');
        }
    }

    static async validateCitizenData(data) {
        const errors = [];

        // Required fields
        const requiredFields = ['citizenId', 'fullName', 'nationalId', 'dateOfBirth'];
        requiredFields.forEach(field => {
            if (!data[field]) {
                errors.push(`${field} is required`);
            }
        });

        // Email validation
        if (data.email && !this.isValidEmail(data.email)) {
            errors.push('Invalid email format');
        }

        // Phone validation
        if (data.phoneNumber && !this.isValidPhone(data.phoneNumber)) {
            errors.push('Invalid phone number format');
        }

        // Date of birth validation
        if (data.dateOfBirth) {
            const dob = new Date(data.dateOfBirth);
            const today = new Date();
            
            if (dob > today) {
                errors.push('Date of birth cannot be in the future');
            }
            
            // Check if age is reasonable (between 0 and 120)
            const age = today.getFullYear() - dob.getFullYear();
            if (age < 0 || age > 120) {
                errors.push('Invalid date of birth');
            }
        }

        // National ID format validation
        if (data.nationalId && !this.isValidNationalId(data.nationalId)) {
            errors.push('Invalid national ID format');
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }

    static isValidEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    static isValidPhone(phone) {
        const re = /^[\+]?[1-9][\d]{0,15}$/;
        return re.test(phone.replace(/[\s\-\(\)]/g, ''));
    }

    static isValidNationalId(id) {
        // Simple validation - adjust based on country
        return id && id.length >= 8 && id.length <= 12;
    }

    static async backupData(backupType = 'incremental', options = {}) {
        try {
            const response = await api.post('/api/backup', {
                type: backupType,
                options: {
                    compression: options.compression !== false,
                    encryption: options.encryption !== false,
                    verify: options.verify || true,
                    ...options
                }
            });

            logger.info('Data backup initiated', {
                type: backupType,
                backupId: response.backupId
            });

            return {
                success: true,
                backupId: response.backupId,
                estimatedSize: response.estimatedSize,
                startTime: response.startTime
            };
        } catch (error) {
            logger.error('Backup failed', { type: backupType, error });
            return errorHandler.handleError(error, 'Data Backup');
        }
    }

    static async restoreData(backupId, options = {}) {
        try {
            const response = await api.post('/api/restore', {
                backupId,
                options: {
                    dryRun: options.dryRun || false,
                    validateOnly: options.validateOnly || false,
                    ...options
                }
            });

            logger.securityEvent('data_restore', {
                backupId,
                timestamp: new Date().toISOString()
            });

            return {
                success: true,
                restoreId: response.restoreId,
                estimatedDuration: response.estimatedDuration,
                warnings: response.warnings || []
            };
        } catch (error) {
            logger.error('Restore failed', { backupId, error });
            return errorHandler.handleError(error, 'Data Restore');
        }
    }

    static async mergeDuplicateRecords(duplicateIds, masterId) {
        try {
            const response = await api.post('/api/merge', {
                duplicateIds,
                masterId,
                strategy: 'preserve_master'
            });

            logger.info('Duplicate merge completed', {
                masterId,
                mergedCount: duplicateIds.length,
                mergeId: response.mergeId
            });

            return {
                success: true,
                mergeId: response.mergeId,
                statistics: response.statistics,
                conflicts: response.conflicts || []
            };
        } catch (error) {
            logger.error('Merge failed', { masterId, error });
            return errorHandler.handleError(error, 'Merge Duplicates');
        }
    }

    static async auditDataQuality(rules = []) {
        try {
            const response = await api.post('/api/audit/quality', {
                rules: rules.length > 0 ? rules : this.getDefaultQualityRules(),
                scope: 'all'
            });

            return {
                success: true,
                auditId: response.auditId,
                issues: response.issues || [],
                statistics: response.statistics
            };
        } catch (error) {
            logger.error('Data quality audit failed', error);
            return errorHandler.handleError(error, 'Data Quality Audit');
        }
    }

    static getDefaultQualityRules() {
        return [
            {
                id: 'required_fields',
                name: 'Required Fields Check',
                description: 'Check for missing required fields',
                severity: 'high'
            },
            {
                id: 'data_format',
                name: 'Data Format Validation',
                description: 'Validate field formats (email, phone, dates)',
                severity: 'medium'
            },
            {
                id: 'consistency',
                name: 'Data Consistency',
                description: 'Check for inconsistent data across fields',
                severity: 'medium'
            },
            {
                id: 'duplicates',
                name: 'Duplicate Detection',
                description: 'Identify potential duplicate records',
                severity: 'high'
            }
        ];
    }
}

export default DataService;