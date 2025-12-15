// src/models/Citizen.js
export class Citizen {
    constructor(data = {}) {
        this.id = data.id || '';
        this.citizenId = data.citizenId || '';
        this.fullName = data.fullName || '';
        this.nationalId = data.nationalId || '';
        this.dateOfBirth = data.dateOfBirth || '';
        this.address = data.address || '';
        this.city = data.city || '';
        this.postalCode = data.postalCode || '';
        this.phoneNumber = data.phoneNumber || '';
        this.email = data.email || '';
        this.gender = data.gender || '';
        this.maritalStatus = data.maritalStatus || '';
        this.occupation = data.occupation || '';
        this.income = data.income || 0;
        this.taxId = data.taxId || '';
        this.healthRecordId = data.healthRecordId || '';
        this.voterId = data.voterId || '';
        this.passportNumber = data.passportNumber || '';
        this.drivingLicense = data.drivingLicense || '';
        this.educationLevel = data.educationLevel || '';
        this.emergencyContact = data.emergencyContact || {};
        this.lastUpdated = data.lastUpdated || new Date().toISOString();
        this.dataSensitivity = data.dataSensitivity || 'high';
        this.anonymizationLevel = data.anonymizationLevel || 'none';
        this.accessLogs = data.accessLogs || [];
        this.consentGiven = data.consentGiven || false;
        this.consentDate = data.consentDate || null;
        this.restrictions = data.restrictions || [];
        this.tags = data.tags || [];
    }

    static createFromDatabase(row) {
        return new Citizen({
            id: row.id,
            citizenId: row.citizen_id,
            fullName: row.full_name,
            nationalId: row.national_id,
            dateOfBirth: row.date_of_birth,
            address: row.address,
            city: row.city,
            postalCode: row.postal_code,
            phoneNumber: row.phone_number,
            email: row.email,
            gender: row.gender,
            maritalStatus: row.marital_status,
            occupation: row.occupation,
            income: row.income,
            taxId: row.tax_id,
            healthRecordId: row.health_record_id,
            voterId: row.voter_id,
            passportNumber: row.passport_number,
            drivingLicense: row.driving_license,
            educationLevel: row.education_level,
            emergencyContact: row.emergency_contact ? JSON.parse(row.emergency_contact) : {},
            lastUpdated: row.last_updated,
            dataSensitivity: row.data_sensitivity,
            anonymizationLevel: row.anonymization_level,
            accessLogs: row.access_logs ? JSON.parse(row.access_logs) : [],
            consentGiven: row.consent_given,
            consentDate: row.consent_date,
            restrictions: row.restrictions ? JSON.parse(row.restrictions) : [],
            tags: row.tags ? JSON.parse(row.tags) : []
        });
    }

    toDatabaseFormat() {
        return {
            citizen_id: this.citizenId,
            full_name: this.fullName,
            national_id: this.nationalId,
            date_of_birth: this.dateOfBirth,
            address: this.address,
            city: this.city,
            postal_code: this.postalCode,
            phone_number: this.phoneNumber,
            email: this.email,
            gender: this.gender,
            marital_status: this.maritalStatus,
            occupation: this.occupation,
            income: this.income,
            tax_id: this.taxId,
            health_record_id: this.healthRecordId,
            voter_id: this.voterId,
            passport_number: this.passportNumber,
            driving_license: this.drivingLicense,
            education_level: this.educationLevel,
            emergency_contact: JSON.stringify(this.emergencyContact),
            last_updated: this.lastUpdated,
            data_sensitivity: this.dataSensitivity,
            anonymization_level: this.anonymizationLevel,
            access_logs: JSON.stringify(this.accessLogs),
            consent_given: this.consentGiven,
            consent_date: this.consentDate,
            restrictions: JSON.stringify(this.restrictions),
            tags: JSON.stringify(this.tags)
        };
    }

    getAnonymizedData(level = 'basic') {
        const levels = {
            basic: {
                id: this.id,
                citizenId: this.citizenId.substring(0, 4) + '****',
                fullName: this.getAnonymizedName(),
                nationalId: this.nationalId.substring(0, 3) + '*****',
                dateOfBirth: this.dateOfBirth.substring(0, 4) + ' [YEAR ONLY]',
                address: '[ANONYMIZED]',
                city: this.city,
                postalCode: '*****',
                phoneNumber: '[REDACTED]',
                email: this.getAnonymizedEmail(),
                gender: this.gender,
                maritalStatus: '[GENERALIZED]',
                occupation: '[CATEGORY]',
                income: this.getIncomeRange(),
                taxId: '***-**-****',
                healthRecordId: 'HR-' + this.hashId(this.healthRecordId),
                voterId: 'VOTER-' + this.hashId(this.voterId),
                passportNumber: 'PASSPORT-' + this.hashId(this.passportNumber),
                drivingLicense: 'DL-' + this.hashId(this.drivingLicense),
                educationLevel: this.educationLevel,
                emergencyContact: '[REDACTED]',
                lastUpdated: this.lastUpdated,
                dataSensitivity: this.dataSensitivity,
                anonymizationLevel: level,
                accessLogs: this.accessLogs.map(log => ({
                    ...log,
                    user: '[ANONYMIZED]',
                    details: '[REDACTED]'
                })),
                consentGiven: this.consentGiven,
                consentDate: this.consentDate,
                restrictions: this.restrictions,
                tags: this.tags
            },
            advanced: {
                id: this.hashId(this.id),
                citizenId: 'CID-' + this.hashId(this.citizenId),
                fullName: '[ANONYMIZED CITIZEN]',
                nationalId: '[REDACTED]',
                dateOfBirth: this.getBirthDecade(),
                address: this.getGeneralizedLocation(),
                city: '[REGION]',
                postalCode: '[REDACTED]',
                phoneNumber: '[REDACTED]',
                email: '[REDACTED]',
                gender: this.gender,
                maritalStatus: '[GENERALIZED]',
                occupation: '[INDUSTRY CATEGORY]',
                income: this.getIncomeBracket(),
                taxId: '[REDACTED]',
                healthRecordId: 'MEDICAL-' + this.hashId(this.healthRecordId),
                voterId: '[REDACTED]',
                passportNumber: '[REDACTED]',
                drivingLicense: '[REDACTED]',
                educationLevel: this.getEducationCategory(),
                emergencyContact: '[FULLY REDACTED]',
                lastUpdated: this.getYearMonth(this.lastUpdated),
                dataSensitivity: 'medium',
                anonymizationLevel: level,
                accessLogs: [],
                consentGiven: this.consentGiven,
                consentDate: this.getYearMonth(this.consentDate),
                restrictions: this.restrictions,
                tags: this.tags.filter(tag => !tag.includes('sensitive'))
            },
            strict: {
                id: this.hashId(this.id + level + 'strict'),
                citizenId: 'ANO-' + this.hashId(this.citizenId),
                fullName: '[ANONYMIZED]',
                nationalId: '[REDACTED]',
                dateOfBirth: '[BUCKETIZED BY DECADE]',
                address: '[GENERALIZED LOCATION]',
                city: '[REDACTED]',
                postalCode: '[REDACTED]',
                phoneNumber: '[REDACTED]',
                email: '[REDACTED]',
                gender: '[GENERALIZED]',
                maritalStatus: '[CATEGORY]',
                occupation: '[INDUSTRY]',
                income: '[BUCKETIZED RANGE]',
                taxId: '[REDACTED]',
                healthRecordId: '[REDACTED]',
                voterId: '[REDACTED]',
                passportNumber: '[REDACTED]',
                drivingLicense: '[REDACTED]',
                educationLevel: '[EDUCATION LEVEL]',
                emergencyContact: '[REDACTED]',
                lastUpdated: '[QUARTER YEAR]',
                dataSensitivity: 'low',
                anonymizationLevel: level,
                accessLogs: [],
                consentGiven: true,
                consentDate: '[QUARTER YEAR]',
                restrictions: [],
                tags: ['anonymized', 'processed']
            }
        };

        return levels[level] || levels.basic;
    }

    getAnonymizedName() {
        if (!this.fullName) return '[ANONYMIZED]';
        const parts = this.fullName.split(' ');
        if (parts.length === 1) return parts[0].charAt(0) + '***';
        return parts[0].charAt(0) + '*** ' + parts[parts.length - 1].charAt(0) + '***';
    }

    getAnonymizedEmail() {
        if (!this.email) return '[REDACTED]';
        const [local, domain] = this.email.split('@');
        return local.charAt(0) + '***@' + domain;
    }

    getIncomeRange() {
        if (!this.income) return '[NOT DISCLOSED]';
        const ranges = [
            { max: 25000, label: 'Under 25k' },
            { max: 50000, label: '25k-50k' },
            { max: 100000, label: '50k-100k' },
            { max: 200000, label: '100k-200k' },
            { max: Infinity, label: '200k+' }
        ];
        
        const range = ranges.find(r => this.income <= r.max);
        return range ? range.label : '[NOT DISCLOSED]';
    }

    getIncomeBracket() {
        if (!this.income) return '[NOT DISCLOSED]';
        const bracket = Math.floor(this.income / 50000) * 50000;
        return `$${bracket}-$${bracket + 50000}`;
    }

    getBirthDecade() {
        if (!this.dateOfBirth) return '[UNKNOWN]';
        const year = parseInt(this.dateOfBirth.substring(0, 4));
        const decade = Math.floor(year / 10) * 10;
        return `${decade}s`;
    }

    getGeneralizedLocation() {
        if (!this.address) return '[UNKNOWN LOCATION]';
        // Simple generalization - in real app, use geocoding
        if (this.address.toLowerCase().includes('street')) return 'Street Address';
        if (this.address.toLowerCase().includes('avenue')) return 'Avenue Address';
        if (this.address.toLowerCase().includes('road')) return 'Road Address';
        return 'Residential Address';
    }

    getEducationCategory() {
        const categories = {
            'High School': 'Secondary Education',
            'Bachelor': 'Undergraduate Degree',
            'Master': 'Graduate Degree',
            'PhD': 'Doctorate',
            'Diploma': 'Vocational Training'
        };
        
        return categories[this.educationLevel] || 'Education';
    }

    getYearMonth(dateString) {
        if (!dateString) return '[UNKNOWN]';
        const date = new Date(dateString);
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    }

    hashId(id) {
        if (!id) return '000000';
        // Simple hash for demo - in production use proper hashing
        let hash = 0;
        for (let i = 0; i < id.length; i++) {
            hash = ((hash << 5) - hash) + id.charCodeAt(i);
            hash = hash & hash;
        }
        return Math.abs(hash).toString(16).substring(0, 6).toUpperCase();
    }

    addAccessLog(userId, action, details = {}) {
        const logEntry = {
            timestamp: new Date().toISOString(),
            userId,
            action,
            details,
            ipAddress: details.ipAddress || 'unknown',
            userAgent: details.userAgent || 'unknown'
        };
        
        this.accessLogs.unshift(logEntry);
        this.lastUpdated = new Date().toISOString();
        
        // Keep only last 100 access logs
        if (this.accessLogs.length > 100) {
            this.accessLogs = this.accessLogs.slice(0, 100);
        }
        
        return logEntry;
    }

    getAccessSummary() {
        const last30Days = new Date();
        last30Days.setDate(last30Days.getDate() - 30);
        
        const recentAccess = this.accessLogs.filter(log => 
            new Date(log.timestamp) > last30Days
        );
        
        return {
            totalAccesses: this.accessLogs.length,
            recentAccesses: recentAccess.length,
            lastAccessed: this.accessLogs[0]?.timestamp || null,
            mostCommonAction: this.getMostCommonAction(),
            accessByUser: this.getAccessByUser()
        };
    }

    getMostCommonAction() {
        const actions = {};
        this.accessLogs.forEach(log => {
            actions[log.action] = (actions[log.action] || 0) + 1;
        });
        
        return Object.entries(actions)
            .sort(([,a], [,b]) => b - a)[0] || ['none', 0];
    }

    getAccessByUser() {
        const users = {};
        this.accessLogs.forEach(log => {
            users[log.userId] = (users[log.userId] || 0) + 1;
        });
        
        return Object.entries(users)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 5);
    }

    validate() {
        const errors = [];
        
        if (!this.citizenId) errors.push('Citizen ID is required');
        if (!this.fullName) errors.push('Full name is required');
        if (!this.nationalId) errors.push('National ID is required');
        if (!this.dateOfBirth) errors.push('Date of birth is required');
        
        // Validate email format
        if (this.email && !this.isValidEmail(this.email)) {
            errors.push('Invalid email format');
        }
        
        // Validate phone number
        if (this.phoneNumber && !this.isValidPhone(this.phoneNumber)) {
            errors.push('Invalid phone number format');
        }
        
        // Validate date of birth is not in future
        if (this.dateOfBirth) {
            const dob = new Date(this.dateOfBirth);
            const today = new Date();
            if (dob > today) {
                errors.push('Date of birth cannot be in the future');
            }
        }
        
        return {
            isValid: errors.length === 0,
            errors
        };
    }

    isValidEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    isValidPhone(phone) {
        const re = /^[\+]?[1-9][\d]{0,15}$/;
        return re.test(phone.replace(/[\s\-\(\)]/g, ''));
    }

    toJSON() {
        return {
            id: this.id,
            citizenId: this.citizenId,
            fullName: this.fullName,
            nationalId: this.nationalId,
            dateOfBirth: this.dateOfBirth,
            address: this.address,
            city: this.city,
            postalCode: this.postalCode,
            phoneNumber: this.phoneNumber,
            email: this.email,
            gender: this.gender,
            maritalStatus: this.maritalStatus,
            occupation: this.occupation,
            income: this.income,
            taxId: this.taxId,
            healthRecordId: this.healthRecordId,
            voterId: this.voterId,
            passportNumber: this.passportNumber,
            drivingLicense: this.drivingLicense,
            educationLevel: this.educationLevel,
            emergencyContact: this.emergencyContact,
            lastUpdated: this.lastUpdated,
            dataSensitivity: this.dataSensitivity,
            anonymizationLevel: this.anonymizationLevel,
            accessLogs: this.accessLogs,
            consentGiven: this.consentGiven,
            consentDate: this.consentDate,
            restrictions: this.restrictions,
            tags: this.tags
        };
    }

    static fromJSON(json) {
        return new Citizen(json);
    }

    clone() {
        return new Citizen(this.toJSON());
    }

    merge(other) {
        return new Citizen({
            ...this.toJSON(),
            ...other
        });
    }
}