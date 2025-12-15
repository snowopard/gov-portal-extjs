// src/models/AccessRequest.js
export class AccessRequest {
    constructor(data = {}) {
        this.id = data.id || `REQ-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
        this.requester = data.requester || {
            id: '',
            name: '',
            email: '',
            department: '',
            role: '',
            clearanceLevel: 'level1'
        };
        this.purpose = data.purpose || '';
        this.dataScope = data.dataScope || {
            type: 'citizen_data',
            filters: {},
            fields: [],
            timeframe: {
                start: null,
                end: null
            }
        };
        this.recordsRequested = data.recordsRequested || 0;
        this.status = data.status || 'pending';
        this.submittedDate = data.submittedDate || new Date().toISOString();
        this.riskLevel = data.riskLevel || 'low';
        this.approvalFlow = data.approvalFlow || this.getDefaultApprovalFlow();
        this.rejectionReason = data.rejectionReason || '';
        this.comments = data.comments || [];
        this.attachments = data.attachments || [];
        this.metadata = data.metadata || {
            urgency: 'normal',
            classification: 'internal',
            retentionPeriod: '30 days',
            exportFormat: 'json',
            encryptionRequired: true
        };
        this.accessLog = data.accessLog || [];
        this.notifications = data.notifications || [];
    }

    getDefaultApprovalFlow() {
        return [
            {
                stage: 'Request Initiated',
                status: 'completed',
                timestamp: new Date().toISOString(),
                auto: true
            },
            {
                stage: 'Manager Review',
                status: 'pending',
                assignedTo: null,
                dueBy: this.addBusinessDays(new Date(), 2),
                instructions: 'Review request for departmental relevance'
            },
            {
                stage: 'Data Officer',
                status: 'pending',
                assignedTo: null,
                dueBy: this.addBusinessDays(new Date(), 3),
                instructions: 'Assess data sensitivity and compliance'
            },
            {
                stage: 'Security Clearance',
                status: 'pending',
                assignedTo: null,
                dueBy: this.addBusinessDays(new Date(), 5),
                instructions: 'Verify security requirements'
            },
            {
                stage: 'Final Audit',
                status: 'pending',
                assignedTo: null,
                dueBy: this.addBusinessDays(new Date(), 7),
                instructions: 'Final compliance check and approval'
            }
        ];
    }

    addBusinessDays(date, days) {
        const result = new Date(date);
        let added = 0;
        
        while (added < days) {
            result.setDate(result.getDate() + 1);
            const day = result.getDay();
            if (day !== 0 && day !== 6) {
                added++;
            }
        }
        
        return result.toISOString();
    }

    getCurrentStage() {
        return this.approvalFlow.find(stage => 
            stage.status === 'pending' || stage.status === 'in-progress'
        ) || this.approvalFlow[this.approvalFlow.length - 1];
    }

    getNextStage() {
        const currentStage = this.getCurrentStage();
        const currentIndex = this.approvalFlow.findIndex(stage => stage.stage === currentStage.stage);
        
        if (currentIndex < this.approvalFlow.length - 1) {
            return this.approvalFlow[currentIndex + 1];
        }
        
        return null;
    }

    getSLAStatus() {
        const now = new Date();
        const submitted = new Date(this.submittedDate);
        const daysDiff = Math.floor((now - submitted) / (1000 * 60 * 60 * 24));
        
        const slaConfig = {
            pending: 7,
            'under-review': 5,
            approved: 3,
            rejected: 1
        };
        
        const maxDays = slaConfig[this.status] || 7;
        
        if (daysDiff > maxDays) return 'overdue';
        if (daysDiff > maxDays - 2) return 'at-risk';
        return 'on-track';
    }

    calculateRiskScore() {
        let score = 0;
        
        // Data sensitivity
        const sensitivityWeights = {
            'citizen_data': 30,
            'financial_data': 40,
            'health_data': 50,
            'identification_data': 60
        };
        
        score += sensitivityWeights[this.dataScope.type] || 20;
        
        // Records count
        if (this.recordsRequested > 100000) score += 30;
        else if (this.recordsRequested > 10000) score += 20;
        else if (this.recordsRequested > 1000) score += 10;
        
        // Requester clearance
        const clearanceWeights = {
            'level1': 30,
            'level2': 20,
            'level3': 10,
            'level4': 5,
            'level5': 0
        };
        
        score += clearanceWeights[this.requester.clearanceLevel] || 30;
        
        // Purpose risk
        const highRiskPurposes = [
            'external_sharing',
            'commercial_use',
            'research_external',
            'third_party_processing'
        ];
        
        if (highRiskPurposes.some(purpose => this.purpose.includes(purpose))) {
            score += 25;
        }
        
        // Timeframe
        if (this.dataScope.timeframe.start && this.dataScope.timeframe.end) {
            const start = new Date(this.dataScope.timeframe.start);
            const end = new Date(this.dataScope.timeframe.end);
            const diffDays = Math.floor((end - start) / (1000 * 60 * 60 * 24));
            
            if (diffDays > 365) score += 20;
            else if (diffDays > 180) score += 15;
            else if (diffDays > 90) score += 10;
        }
        
        return Math.min(Math.max(score, 0), 100);
    }

    updateRiskLevel() {
        const score = this.calculateRiskScore();
        
        if (score >= 70) this.riskLevel = 'high';
        else if (score >= 40) this.riskLevel = 'medium';
        else this.riskLevel = 'low';
        
        return this.riskLevel;
    }

    approve(stage, approver, comments = '') {
        const stageIndex = this.approvalFlow.findIndex(s => s.stage === stage);
        
        if (stageIndex !== -1) {
            this.approvalFlow[stageIndex].status = 'approved';
            this.approvalFlow[stageIndex].approvedBy = approver;
            this.approvalFlow[stageIndex].approvedAt = new Date().toISOString();
            this.approvalFlow[stageIndex].comments = comments;
            
            // Move to next stage if not final
            if (stageIndex < this.approvalFlow.length - 1) {
                this.approvalFlow[stageIndex + 1].status = 'in-progress';
            } else {
                // Final stage approved
                this.status = 'approved';
                this.addComment('system', 'Request fully approved and ready for processing');
            }
            
            this.addNotification({
                type: 'approval',
                message: `Stage "${stage}" approved by ${approver}`,
                timestamp: new Date().toISOString(),
                read: false
            });
            
            return true;
        }
        
        return false;
    }

    reject(stage, rejecter, reason) {
        const stageIndex = this.approvalFlow.findIndex(s => s.stage === stage);
        
        if (stageIndex !== -1) {
            this.approvalFlow[stageIndex].status = 'rejected';
            this.approvalFlow[stageIndex].rejectedBy = rejecter;
            this.approvalFlow[stageIndex].rejectedAt = new Date().toISOString();
            this.approvalFlow[stageIndex].rejectionReason = reason;
            
            this.status = 'rejected';
            this.rejectionReason = reason;
            
            this.addComment('system', `Request rejected at stage "${stage}": ${reason}`);
            
            this.addNotification({
                type: 'rejection',
                message: `Stage "${stage}" rejected by ${rejecter}`,
                timestamp: new Date().toISOString(),
                read: false
            });
            
            return true;
        }
        
        return false;
    }

    addComment(author, text, type = 'comment') {
        const comment = {
            id: `comment-${Date.now()}`,
            author,
            text,
            type,
            timestamp: new Date().toISOString(),
            edited: false
        };
        
        this.comments.push(comment);
        return comment;
    }

    addNotification(notification) {
        this.notifications.push({
            ...notification,
            id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`
        });
        
        // Keep only last 50 notifications
        if (this.notifications.length > 50) {
            this.notifications = this.notifications.slice(-50);
        }
    }

    markNotificationRead(notificationId) {
        const notification = this.notifications.find(n => n.id === notificationId);
        if (notification) {
            notification.read = true;
            return true;
        }
        return false;
    }

    addAttachment(file) {
        const attachment = {
            id: `attch-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
            filename: file.name,
            size: file.size,
            type: file.type,
            uploadedAt: new Date().toISOString(),
            uploadedBy: this.requester.id,
            url: URL.createObjectURL(file)
        };
        
        this.attachments.push(attachment);
        return attachment;
    }

    removeAttachment(attachmentId) {
        const index = this.attachments.findIndex(a => a.id === attachmentId);
        if (index !== -1) {
            const attachment = this.attachments[index];
            URL.revokeObjectURL(attachment.url); // Clean up object URL
            this.attachments.splice(index, 1);
            return true;
        }
        return false;
    }

    logAccess(userId, action, details = {}) {
        const logEntry = {
            timestamp: new Date().toISOString(),
            userId,
            action,
            details,
            ipAddress: details.ipAddress || 'unknown'
        };
        
        this.accessLog.unshift(logEntry);
        
        // Keep only last 100 access logs
        if (this.accessLog.length > 100) {
            this.accessLog = this.accessLog.slice(0, 100);
        }
        
        return logEntry;
    }

    getProgressPercentage() {
        const totalStages = this.approvalFlow.length;
        const completedStages = this.approvalFlow.filter(stage => 
            stage.status === 'approved' || stage.status === 'rejected'
        ).length;
        
        return Math.round((completedStages / totalStages) * 100);
    }

    getEstimatedCompletion() {
        const currentStage = this.getCurrentStage();
        if (!currentStage.dueBy) return null;
        
        const dueDate = new Date(currentStage.dueBy);
        const now = new Date();
        
        if (dueDate < now) return 'Overdue';
        
        const diffDays = Math.ceil((dueDate - now) / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) return 'Today';
        if (diffDays === 1) return 'Tomorrow';
        if (diffDays < 7) return `In ${diffDays} days`;
        
        return dueDate.toLocaleDateString();
    }

    validate() {
        const errors = [];
        
        if (!this.requester.id) errors.push('Requester ID is required');
        if (!this.requester.name) errors.push('Requester name is required');
        if (!this.purpose || this.purpose.length < 10) errors.push('Purpose must be at least 10 characters');
        if (!this.dataScope.type) errors.push('Data scope type is required');
        if (this.recordsRequested <= 0) errors.push('Number of records must be positive');
        if (this.recordsRequested > 1000000) errors.push('Cannot request more than 1,000,000 records');
        
        // Validate timeframe if provided
        if (this.dataScope.timeframe.start && this.dataScope.timeframe.end) {
            const start = new Date(this.dataScope.timeframe.start);
            const end = new Date(this.dataScope.timeframe.end);
            
            if (start > end) errors.push('Start date cannot be after end date');
            
            const maxRange = 365 * 5; // 5 years
            const diffDays = Math.floor((end - start) / (1000 * 60 * 60 * 24));
            if (diffDays > maxRange) errors.push(`Time range cannot exceed ${maxRange} days`);
        }
        
        return {
            isValid: errors.length === 0,
            errors
        };
    }

    toJSON() {
        return {
            id: this.id,
            requester: this.requester,
            purpose: this.purpose,
            dataScope: this.dataScope,
            recordsRequested: this.recordsRequested,
            status: this.status,
            submittedDate: this.submittedDate,
            riskLevel: this.riskLevel,
            approvalFlow: this.approvalFlow,
            rejectionReason: this.rejectionReason,
            comments: this.comments,
            attachments: this.attachments,
            metadata: this.metadata,
            accessLog: this.accessLog,
            notifications: this.notifications
        };
    }

    static fromJSON(json) {
        return new AccessRequest(json);
    }

    clone() {
        return new AccessRequest(this.toJSON());
    }

    static createSampleRequest() {
        return new AccessRequest({
            requester: {
                id: 'user-12345',
                name: 'Dr. Emily Chen',
                email: 'emily.chen@health.gov',
                department: 'Healthcare Analytics',
                role: 'Senior Data Scientist',
                clearanceLevel: 'level3'
            },
            purpose: 'COVID-19 vaccination trend analysis for public health research and policy development',
            dataScope: {
                type: 'health_data',
                filters: {
                    vaccinationStatus: 'fully_vaccinated',
                    ageGroup: ['18-65'],
                    region: ['North', 'South']
                },
                fields: ['age', 'gender', 'vaccination_date', 'vaccine_type', 'postal_code'],
                timeframe: {
                    start: '2021-01-01',
                    end: '2023-12-31'
                }
            },
            recordsRequested: 500000,
            metadata: {
                urgency: 'high',
                classification: 'confidential',
                retentionPeriod: '6 months',
                exportFormat: 'csv',
                encryptionRequired: true
            }
        });
    }
}