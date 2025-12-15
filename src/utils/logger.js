// src/utils/logger.js
class Logger {
    constructor() {
        this.enabled = process.env.NODE_ENV !== 'production';
        this.levels = {
            debug: 0,
            info: 1,
            warn: 2,
            error: 3
        };
        this.currentLevel = this.levels.info;
    }

    setLevel(level) {
        if (this.levels[level] !== undefined) {
            this.currentLevel = this.levels[level];
        }
    }

    formatMessage(level, message, ...args) {
        const timestamp = new Date().toISOString();
        const formattedArgs = args.map(arg => 
            typeof arg === 'object' ? JSON.stringify(arg, null, 2) : arg
        );
        return `[${timestamp}] [${level.toUpperCase()}] ${message} ${formattedArgs.join(' ')}`;
    }

    debug(message, ...args) {
        if (this.enabled && this.currentLevel <= this.levels.debug) {
            console.debug(this.formatMessage('debug', message, ...args));
        }
    }

    info(message, ...args) {
        if (this.enabled && this.currentLevel <= this.levels.info) {
            console.info(this.formatMessage('info', message, ...args));
        }
    }

    warn(message, ...args) {
        if (this.enabled && this.currentLevel <= this.levels.warn) {
            console.warn(this.formatMessage('warn', message, ...args));
        }
    }

    error(message, ...args) {
        if (this.enabled && this.currentLevel <= this.levels.error) {
            console.error(this.formatMessage('error', message, ...args));
        }
    }

    securityEvent(event, details = {}) {
        const logEntry = {
            timestamp: new Date().toISOString(),
            event,
            ...details,
            severity: this.determineSeverity(event),
            environment: process.env.NODE_ENV
        };

        this.info('SECURITY EVENT', logEntry);
        
        // In production, this would send to a security monitoring service
        if (process.env.NODE_ENV === 'production') {
            this.sendToSecurityMonitoring(logEntry);
        }
    }

    auditLog(action, user, resource, details = {}) {
        const logEntry = {
            timestamp: new Date().toISOString(),
            action,
            user,
            resource,
            ...details,
            ip: details.ip || 'unknown',
            userAgent: navigator.userAgent
        };

        this.info('AUDIT LOG', logEntry);
    }

    determineSeverity(event) {
        const highSeverityEvents = [
            'failed_login',
            'unauthorized_access',
            'data_breach',
            'security_policy_violation'
        ];
        
        const mediumSeverityEvents = [
            'suspicious_activity',
            'multiple_failed_attempts',
            'unusual_location'
        ];

        if (highSeverityEvents.includes(event)) return 'high';
        if (mediumSeverityEvents.includes(event)) return 'medium';
        return 'low';
    }

    sendToSecurityMonitoring(logEntry) {
        // This would be implemented to send logs to a security monitoring service
        // For now, we just log it
        console.log('[SECURITY MONITORING]', logEntry);
    }
}

export const logger = new Logger();