// src/models/AuthEvent.js
export class AuthEvent {
    constructor(data = {}) {
        this.id = data.id || `AUTH-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
        this.timestamp = data.timestamp || new Date().toISOString();
        this.user = data.user || {
            id: '',
            username: '',
            email: '',
            role: '',
            department: ''
        };
        this.device = data.device || {
            type: 'unknown',
            id: '',
            os: '',
            browser: '',
            ipAddress: '',
            userAgent: ''
        };
        this.location = data.location || {
            ip: '',
            country: '',
            region: '',
            city: '',
            coordinates: null,
            vpn: false,
            proxy: false
        };
        this.authentication = data.authentication || {
            method: 'password',
            success: true,
            duration: 0,
            factors: 1,
            mfaUsed: false,
            riskScore: 0
        };
        this.session = data.session || {
            id: '',
            startedAt: new Date().toISOString(),
            endedAt: null,
            duration: 0,
            actions: [],
            timeout: 900000 // 15 minutes in milliseconds
        };
        this.eventType = data.eventType || 'login';
        this.details = data.details || {};
        this.securityContext = data.securityContext || {
            threatLevel: 'low',
            anomalies: [],
            confidence: 1.0
        };
    }

    calculateRiskScore() {
        let score = 0;
        
        // Device risk
        const deviceRisk = {
            'managed_laptop': 0,
            'managed_mobile': 5,
            'personal_laptop': 20,
            'personal_mobile': 25,
            'tablet': 15,
            'unknown': 40
        };
        
        score += deviceRisk[this.device.type] || 30;
        
        // Location risk
        if (this.location.vpn) score += 15;
        if (this.location.proxy) score += 25;
        
        // Unusual location detection
        if (this.isUnusualLocation()) score += 20;
        
        // Authentication method risk
        const authMethodRisk = {
            'password': 30,
            'password_otp': 15,
            'biometric': 5,
            'hardware_key': 0,
            'fido2': 0
        };
        
        score += authMethodRisk[this.authentication.method] || 30;
        
        // MFA usage
        if (!this.authentication.mfaUsed) score += 25;
        
        // Time-based risk
        const hour = new Date(this.timestamp).getHours();
        if (hour < 6 || hour > 22) score += 15; // Off-hours access
        
        // Failed authentication
        if (!this.authentication.success) score += 40;
        
        // Authentication duration (too fast or too slow)
        if (this.authentication.duration < 100) score += 10; // Too fast (bot)
        if (this.authentication.duration > 10000) score += 5; // Too slow
        
        return Math.min(Math.max(score, 0), 100);
    }

    isUnusualLocation() {
        // In a real app, compare with user's usual locations
        // For demo, mark certain IP ranges as unusual
        
        const usualLocations = [
            '192.168.',       // Internal network
            '10.0.',          // Internal network
            '203.0.113.'      // Example usual range
        ];
        
        const isUsual = usualLocations.some(prefix => 
            this.location.ip.startsWith(prefix)
        );
        
        return !isUsual;
    }

    updateSecurityContext() {
        const score = this.calculateRiskScore();
        
        this.authentication.riskScore = score;
        
        // Determine threat level
        if (score >= 70) {
            this.securityContext.threatLevel = 'high';
            this.securityContext.confidence = 0.9;
        } else if (score >= 40) {
            this.securityContext.threatLevel = 'medium';
            this.securityContext.confidence = 0.7;
        } else {
            this.securityContext.threatLevel = 'low';
            this.securityContext.confidence = 1.0;
        }
        
        // Detect anomalies
        this.securityContext.anomalies = this.detectAnomalies();
        
        return this.securityContext;
    }

    detectAnomalies() {
        const anomalies = [];
        
        // Failed authentication
        if (!this.authentication.success) {
            anomalies.push({
                type: 'failed_auth',
                severity: 'high',
                description: 'Authentication attempt failed'
            });
        }
        
        // Unusual device
        if (this.device.type === 'unknown' || this.device.type === 'unrecognized') {
            anomalies.push({
                type: 'unusual_device',
                severity: 'medium',
                description: 'Authentication from unrecognized device'
            });
        }
        
        // Unusual location
        if (this.isUnusualLocation()) {
            anomalies.push({
                type: 'unusual_location',
                severity: 'medium',
                description: 'Authentication from unusual geographic location'
            });
        }
        
        // Off-hours access
        const hour = new Date(this.timestamp).getHours();
        if (hour < 6 || hour > 22) {
            anomalies.push({
                type: 'off_hours',
                severity: 'low',
                description: 'Authentication outside normal business hours'
            });
        }
        
        // No MFA for high-risk actions
        if (this.eventType === 'sensitive_access' && !this.authentication.mfaUsed) {
            anomalies.push({
                type: 'no_mfa_sensitive',
                severity: 'high',
                description: 'Sensitive access without multi-factor authentication'
            });
        }
        
        return anomalies;
    }

    endSession() {
        this.session.endedAt = new Date().toISOString();
        
        const start = new Date(this.session.startedAt);
        const end = new Date(this.session.endedAt);
        this.session.duration = end - start;
        
        return this.session;
    }

    addSessionAction(action, resource = null, details = {}) {
        const actionEntry = {
            timestamp: new Date().toISOString(),
            action,
            resource,
            details,
            ipAddress: this.device.ipAddress || this.location.ip
        };
        
        this.session.actions.push(actionEntry);
        
        // Keep only last 100 actions
        if (this.session.actions.length > 100) {
            this.session.actions = this.session.actions.slice(-100);
        }
        
        // Update event type if sensitive action
        if (this.isSensitiveAction(action, resource)) {
            this.eventType = 'sensitive_access';
            this.updateSecurityContext();
        }
        
        return actionEntry;
    }

    isSensitiveAction(action, resource) {
        const sensitiveActions = [
            'export_data',
            'delete_data',
            'modify_permissions',
            'view_sensitive',
            'admin_access'
        ];
        
        const sensitiveResources = [
            '/api/citizen-data',
            '/api/financial',
            '/api/health',
            '/api/security',
            '/api/admin'
        ];
        
        return sensitiveActions.includes(action) || 
               (resource && sensitiveResources.some(r => resource.includes(r)));
    }

    getSessionSummary() {
        const duration = this.session.duration || 
            (this.session.endedAt ? 
                new Date(this.session.endedAt) - new Date(this.session.startedAt) : 
                Date.now() - new Date(this.session.startedAt));
        
        return {
            sessionId: this.session.id,
            user: this.user.username,
            device: this.device.type,
            location: this.location.city || this.location.country || 'Unknown',
            startTime: this.session.startedAt,
            endTime: this.session.endedAt,
            duration: this.formatDuration(duration),
            actionsCount: this.session.actions.length,
            riskScore: this.authentication.riskScore,
            threatLevel: this.securityContext.threatLevel
        };
    }

    formatDuration(ms) {
        const seconds = Math.floor(ms / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        
        if (hours > 0) return `${hours}h ${minutes % 60}m`;
        if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
        return `${seconds}s`;
    }

    getGeoLocation() {
        if (this.location.coordinates) {
            return {
                lat: this.location.coordinates.latitude,
                lng: this.location.coordinates.longitude,
                accuracy: this.location.coordinates.accuracy || 0
            };
        }
        
        // Fallback to IP-based location
        return {
            city: this.location.city,
            region: this.location.region,
            country: this.location.country,
            ip: this.location.ip
        };
    }

    isHighRisk() {
        return this.securityContext.threatLevel === 'high' || 
               this.authentication.riskScore >= 70;
    }

    requiresInvestigation() {
        return this.isHighRisk() || 
               this.securityContext.anomalies.some(a => a.severity === 'high');
    }

    toJSON() {
        return {
            id: this.id,
            timestamp: this.timestamp,
            user: this.user,
            device: this.device,
            location: this.location,
            authentication: this.authentication,
            session: this.session,
            eventType: this.eventType,
            details: this.details,
            securityContext: this.securityContext
        };
    }

    static fromJSON(json) {
        return new AuthEvent(json);
    }

    static createSampleEvent() {
        return new AuthEvent({
            user: {
                id: 'user-67890',
                username: 'john.doe',
                email: 'john.doe@finance.gov',
                role: 'analyst',
                department: 'Finance Department'
            },
            device: {
                type: 'managed_laptop',
                id: 'GOV-LT-7890',
                os: 'Windows 11 Enterprise',
                browser: 'Chrome 120.0',
                ipAddress: '10.50.100.45',
                userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            },
            location: {
                ip: '10.50.100.45',
                country: 'Singapore',
                region: 'Central',
                city: 'Singapore',
                vpn: false,
                proxy: false
            },
            authentication: {
                method: 'hardware_key',
                success: true,
                duration: 2300,
                factors: 2,
                mfaUsed: true,
                riskScore: 15
            },
            session: {
                id: `SESS-${Date.now()}`,
                startedAt: new Date().toISOString(),
                actions: [
                    {
                        timestamp: new Date().toISOString(),
                        action: 'login',
                        resource: '/auth/login',
                        details: { method: 'hardware_key' }
                    }
                ]
            },
            eventType: 'login'
        });
    }

    static createSuspiciousEvent() {
        const event = new AuthEvent({
            user: {
                id: 'user-99999',
                username: 'suspicious.user',
                email: 'unknown@example.com',
                role: 'unknown',
                department: 'Unknown'
            },
            device: {
                type: 'unknown',
                id: 'UNKNOWN-DEVICE',
                os: 'Unknown',
                browser: 'Unknown',
                ipAddress: '203.0.113.25',
                userAgent: 'Unknown'
            },
            location: {
                ip: '203.0.113.25',
                country: 'Unknown',
                region: 'Unknown',
                city: 'Remote',
                vpn: true,
                proxy: true
            },
            authentication: {
                method: 'password',
                success: false,
                duration: 120,
                factors: 1,
                mfaUsed: false,
                riskScore: 85
            },
            eventType: 'failed_login'
        });
        
        event.updateSecurityContext();
        return event;
    }
}