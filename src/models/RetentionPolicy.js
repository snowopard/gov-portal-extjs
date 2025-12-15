// src/models/RetentionPolicy.js
export class RetentionPolicy {
    constructor(data = {}) {
        this.id = data.id || `POL-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
        this.name = data.name || '';
        this.description = data.description || '';
        this.category = data.category || 'general';
        this.dataType = data.dataType || 'all';
        this.retentionPeriod = data.retentionPeriod || {
            value: 7,
            unit: 'years',
            from: 'creation'
        };
        this.status = data.status || 'draft';
        this.scope = data.scope || {
            departments: [],
            dataClassifications: [],
            environments: ['production']
        };
        this.anonymizationSchedule = data.anonymizationSchedule || {
            immediate: [],
            afterPeriods: [],
            levels: {
                immediate: 'basic',
                after6Months: 'advanced',
                after1Year: 'strict'
            }
        };
        this.disposalRules = data.disposalRules || {
            method: 'secure_erase',
            verification: 'audit_trail',
            notification: true,
            confirmationRequired: true
        };
        this.exceptions = data.exceptions || {
            legalHold: true,
            activeInvestigations: true,
            researchApprovals: true,
            customExceptions: []
        };
        this.compliance = data.compliance || {
            standards: ['HIPAA', 'GDPR'],
            requirements: [],
            documentation: ''
        };
        this.execution = data.execution || {
            schedule: 'monthly',
            lastExecuted: null,
            nextExecution: null,
            automated: true,
            approvalRequired: false
        };
        this.metadata = data.metadata || {
            createdBy: '',
            createdAt: new Date().toISOString(),
            updatedBy: '',
            updatedAt: new Date().toISOString(),
            version: '1.0',
            tags: []
        };
        this.statistics = data.statistics || {
            affectedRecords: 0,
            lastExecutionCount: 0,
            totalExecutions: 0,
            errors: 0
        };
    }

    parseRetentionPeriod() {
        const { value, unit, from } = this.retentionPeriod;
        
        const unitMultipliers = {
            'days': 1,
            'weeks': 7,
            'months': 30,
            'years': 365,
            'permanent': Infinity
        };
        
        const days = value * (unitMultipliers[unit] || 1);
        
        return {
            days,
            isPermanent: unit === 'permanent',
            fromEvent: from // 'creation', 'last_access', 'last_modified'
        };
    }

    calculateExpirationDate(referenceDate = new Date()) {
        const period = this.parseRetentionPeriod();
        
        if (period.isPermanent) {
            return null; // Never expires
        }
        
        const expiration = new Date(referenceDate);
        expiration.setDate(expiration.getDate() + period.days);
        
        return expiration;
    }

    shouldExecuteNow() {
        if (this.status !== 'active') return false;
        
        if (!this.execution.nextExecution) {
            this.calculateNextExecution();
        }
        
        const now = new Date();
        const nextExec = new Date(this.execution.nextExecution);
        
        return now >= nextExec;
    }

    calculateNextExecution() {
        if (!this.execution.lastExecuted) {
            // First execution - schedule for tomorrow
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            tomorrow.setHours(2, 0, 0, 0); // 2 AM
            
            this.execution.nextExecution = tomorrow.toISOString();
            return this.execution.nextExecution;
        }
        
        const lastExec = new Date(this.execution.lastExecuted);
        const nextExec = new Date(lastExec);
        
        switch (this.execution.schedule) {
            case 'daily':
                nextExec.setDate(nextExec.getDate() + 1);
                break;
            case 'weekly':
                nextExec.setDate(nextExec.getDate() + 7);
                break;
            case 'monthly':
                nextExec.setMonth(nextExec.getMonth() + 1);
                break;
            case 'quarterly':
                nextExec.setMonth(nextExec.getMonth() + 3);
                break;
            case 'yearly':
                nextExec.setFullYear(nextExec.getFullYear() + 1);
                break;
            default:
                // Custom schedule
                const days = parseInt(this.execution.schedule) || 30;
                nextExec.setDate(nextExec.getDate() + days);
        }
        
        nextExec.setHours(2, 0, 0, 0); // Always at 2 AM
        
        this.execution.nextExecution = nextExec.toISOString();
        return this.execution.nextExecution;
    }

    getAnonymizationLevelForAge(dataAgeDays) {
        const { levels } = this.anonymizationSchedule;
        
        if (dataAgeDays >= 365) return levels.after1Year || 'strict';
        if (dataAgeDays >= 180) return levels.after6Months || 'advanced';
        return levels.immediate || 'basic';
    }

    shouldAnonymizeImmediately(field) {
        return this.anonymizationSchedule.immediate.includes(field);
    }

    shouldAnonymizeAfterPeriod(field, dataAgeDays) {
        const period = this.anonymizationSchedule.afterPeriods.find(p => 
            p.field === field && dataAgeDays >= p.afterDays
        );
        
        return period ? period.level : null;
    }

    canDelete(data, context = {}) {
        // Check exceptions first
        if (this.isExcepted(data, context)) {
            return {
                allowed: false,
                reason: 'Exception applies',
                exceptionType: this.getApplicableException(data, context)
            };
        }
        
        // Calculate if data has expired
        const referenceDate = this.getReferenceDate(data, context);
        const expirationDate = this.calculateExpirationDate(referenceDate);
        
        if (!expirationDate) {
            return {
                allowed: false,
                reason: 'Permanent retention'
            };
        }
        
        const now = new Date();
        const hasExpired = now > expirationDate;
        
        return {
            allowed: hasExpired,
            expirationDate,
            daysUntilExpiration: hasExpired ? 0 : 
                Math.ceil((expirationDate - now) / (1000 * 60 * 60 * 24)),
            reason: hasExpired ? 'Retention period expired' : 'Retention period active'
        };
    }

    isExcepted(data, context) {
        // Legal hold
        if (this.exceptions.legalHold && context.legalHold) {
            return true;
        }
        
        // Active investigations
        if (this.exceptions.activeInvestigations && context.activeInvestigation) {
            return true;
        }
        
        // Research approvals
        if (this.exceptions.researchApprovals && context.researchApproval) {
            return true;
        }
        
        // Custom exceptions
        for (const exception of this.exceptions.customExceptions) {
            if (this.evaluateException(exception, data, context)) {
                return true;
            }
        }
        
        return false;
    }

    evaluateException(exception, data, context) {
        // Simple evaluation - in real app, use a rules engine
        switch (exception.type) {
            case 'data_value':
                return data[exception.field] === exception.value;
            case 'date_range':
                const date = new Date(data[exception.field]);
                const start = new Date(exception.startDate);
                const end = new Date(exception.endDate);
                return date >= start && date <= end;
            case 'user_department':
                return context.userDepartment === exception.department;
            case 'custom_rule':
                // Evaluate custom JavaScript rule
                try {
                    const rule = new Function('data', 'context', exception.rule);
                    return rule(data, context);
                } catch (error) {
                    console.error('Failed to evaluate custom rule:', error);
                    return false;
                }
            default:
                return false;
        }
    }

    getApplicableException(data, context) {
        if (this.exceptions.legalHold && context.legalHold) return 'legal_hold';
        if (this.exceptions.activeInvestigations && context.activeInvestigation) return 'active_investigation';
        if (this.exceptions.researchApprovals && context.researchApproval) return 'research_approval';
        
        for (const exception of this.exceptions.customExceptions) {
            if (this.evaluateException(exception, data, context)) {
                return exception.name || 'custom_exception';
            }
        }
        
        return null;
    }

    getReferenceDate(data, context) {
        const { from } = this.retentionPeriod;
        
        switch (from) {
            case 'creation':
                return new Date(data.createdAt || data.timestamp || new Date());
            case 'last_access':
                return new Date(data.lastAccessed || data.accessLog?.[0]?.timestamp || new Date());
            case 'last_modified':
                return new Date(data.updatedAt || data.lastUpdated || new Date());
            case 'event':
                return new Date(context.eventDate || new Date());
            default:
                return new Date();
        }
    }

    validate() {
        const errors = [];
        
        if (!this.name.trim()) {
            errors.push('Policy name is required');
        }
        
        if (!this.category) {
            errors.push('Category is required');
        }
        
        if (!this.retentionPeriod.value || this.retentionPeriod.value <= 0) {
            errors.push('Retention period value must be positive');
        }
        
        if (!this.retentionPeriod.unit) {
            errors.push('Retention period unit is required');
        }
        
        const validUnits = ['days', 'weeks', 'months', 'years', 'permanent'];
        if (!validUnits.includes(this.retentionPeriod.unit)) {
            errors.push(`Retention unit must be one of: ${validUnits.join(', ')}`);
        }
        
        // Validate disposal method
        const validMethods = ['secure_erase', 'cryptographic_erase', 'physical_destruction'];
        if (!validMethods.includes(this.disposalRules.method)) {
            errors.push(`Disposal method must be one of: ${validMethods.join(', ')}`);
        }
        
        // Validate schedule
        const validSchedules = ['daily', 'weekly', 'monthly', 'quarterly', 'yearly'];
        if (!validSchedules.includes(this.execution.schedule) && 
            !/^\d+$/.test(this.execution.schedule)) {
            errors.push('Schedule must be a predefined interval or number of days');
        }
        
        return {
            isValid: errors.length === 0,
            errors
        };
    }

    toJSON() {
        return {
            id: this.id,
            name: this.name,
            description: this.description,
            category: this.category,
            dataType: this.dataType,
            retentionPeriod: this.retentionPeriod,
            status: this.status,
            scope: this.scope,
            anonymizationSchedule: this.anonymizationSchedule,
            disposalRules: this.disposalRules,
            exceptions: this.exceptions,
            compliance: this.compliance,
            execution: this.execution,
            metadata: this.metadata,
            statistics: this.statistics
        };
    }

    static fromJSON(json) {
        return new RetentionPolicy(json);
    }

    clone() {
        return new RetentionPolicy(this.toJSON());
    }

    updateStatistics(executionResult) {
        this.statistics.totalExecutions += 1;
        this.statistics.lastExecutionCount = executionResult.processedRecords || 0;
        this.statistics.affectedRecords += executionResult.processedRecords || 0;
        
        if (executionResult.errors && executionResult.errors.length > 0) {
            this.statistics.errors += executionResult.errors.length;
        }
        
        this.execution.lastExecuted = new Date().toISOString();
        this.calculateNextExecution();
        
        this.metadata.updatedAt = new Date().toISOString();
        this.metadata.updatedBy = executionResult.executedBy || 'system';
    }

    static createSamplePolicy() {
        return new RetentionPolicy({
            name: 'Healthcare Records Retention',
            description: 'Standard medical records retention policy compliant with national archives and HIPAA requirements',
            category: 'healthcare',
            dataType: 'medical_records',
            retentionPeriod: {
                value: 25,
                unit: 'years',
                from: 'last_access'
            },
            status: 'active',
            scope: {
                departments: ['Healthcare', 'Medical Research', 'Public Health'],
                dataClassifications: ['confidential', 'restricted', 'sensitive'],
                environments: ['production', 'staging']
            },
            anonymizationSchedule: {
                immediate: ['contact_info', 'exact_address', 'phone_number', 'email'],
                afterPeriods: [
                    { field: 'specific_diagnosis', afterDays: 180, level: 'advanced' },
                    { field: 'doctor_notes', afterDays: 365, level: 'strict' },
                    { field: 'test_results', afterDays: 730, level: 'strict' }
                ],
                levels: {
                    immediate: 'basic',
                    after6Months: 'advanced',
                    after1Year: 'strict'
                }
            },
            disposalRules: {
                method: 'cryptographic_erase',
                verification: 'audit_trail',
                notification: true,
                confirmationRequired: true,
                witnesses: 2
            },
            exceptions: {
                legalHold: true,
                activeInvestigations: true,
                researchApprovals: true,
                customExceptions: [
                    {
                        name: 'Cancer Research',
                        type: 'data_value',
                        field: 'disease_category',
                        value: 'cancer'
                    }
                ]
            },
            compliance: {
                standards: ['HIPAA', 'GDPR', 'National Archives Act'],
                requirements: [
                    'Maintain audit trail for 10 years',
                    'Notify data protection officer',
                    'Obtain written consent for research use'
                ],
                documentation: 'POL-HEALTH-001 v2.3'
            },
            execution: {
                schedule: 'monthly',
                automated: true,
                approvalRequired: false,
                notifyOnCompletion: true
            },
            metadata: {
                createdBy: 'Dr. Sarah Johnson',
                createdAt: '2023-01-15T10:30:00Z',
                version: '2.3',
                tags: ['medical', 'retention', 'compliance']
            }
        });
    }
}