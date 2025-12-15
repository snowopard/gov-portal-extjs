// src/utils/storage.js
class SecureStorage {
    constructor(namespace = 'govportal') {
        this.namespace = namespace;
        this.prefix = `${namespace}:`;
        this.encryptionEnabled = false;
    }

    setEncryptionKey(key) {
        // In a real implementation, this would set up encryption
        this.encryptionEnabled = !!key;
    }

    getKey(key) {
        return `${this.prefix}${key}`;
    }

    setItem(key, value, options = {}) {
        const storageKey = this.getKey(key);
        const data = {
            value: this.encryptionEnabled ? this.encrypt(value) : value,
            timestamp: new Date().toISOString(),
            ttl: options.ttl,
            ...options.metadata
        };

        try {
            localStorage.setItem(storageKey, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('Storage set error:', error);
            this.cleanup(); // Try to free up space
            return false;
        }
    }

    getItem(key, defaultValue = null) {
        const storageKey = this.getKey(key);
        const item = localStorage.getItem(storageKey);
        
        if (!item) return defaultValue;

        try {
            const data = JSON.parse(item);
            
            // Check TTL
            if (data.ttl) {
                const storedTime = new Date(data.timestamp).getTime();
                const currentTime = Date.now();
                if (currentTime - storedTime > data.ttl * 1000) {
                    this.removeItem(key);
                    return defaultValue;
                }
            }

            const value = this.encryptionEnabled ? this.decrypt(data.value) : data.value;
            return value;
        } catch (error) {
            console.error('Storage get error:', error);
            this.removeItem(key);
            return defaultValue;
        }
    }

    removeItem(key) {
        const storageKey = this.getKey(key);
        localStorage.removeItem(storageKey);
    }

    clear() {
        const keys = Object.keys(localStorage);
        keys.forEach(key => {
            if (key.startsWith(this.prefix)) {
                localStorage.removeItem(key);
            }
        });
    }

    getAll() {
        const items = {};
        const keys = Object.keys(localStorage);
        
        keys.forEach(key => {
            if (key.startsWith(this.prefix)) {
                const itemKey = key.substring(this.prefix.length);
                items[itemKey] = this.getItem(itemKey);
            }
        });
        
        return items;
    }

    cleanup() {
        // Remove expired items
        const keys = Object.keys(localStorage);
        const now = Date.now();
        
        keys.forEach(key => {
            if (key.startsWith(this.prefix)) {
                try {
                    const item = localStorage.getItem(key);
                    const data = JSON.parse(item);
                    
                    if (data.ttl) {
                        const storedTime = new Date(data.timestamp).getTime();
                        if (now - storedTime > data.ttl * 1000) {
                            localStorage.removeItem(key);
                        }
                    }
                } catch (error) {
                    // If item is not JSON, remove it
                    localStorage.removeItem(key);
                }
            }
        });
    }

    encrypt(text) {
        // Basic encryption - in production, use proper crypto
        return btoa(encodeURIComponent(text));
    }

    decrypt(text) {
        // Basic decryption - in production, use proper crypto
        return decodeURIComponent(atob(text));
    }

    // Session storage wrapper
    setSession(key, value) {
        const data = {
            value,
            timestamp: new Date().toISOString()
        };
        sessionStorage.setItem(this.getKey(key), JSON.stringify(data));
    }

    getSession(key, defaultValue = null) {
        const item = sessionStorage.getItem(this.getKey(key));
        if (!item) return defaultValue;
        
        try {
            const data = JSON.parse(item);
            return data.value;
        } catch (error) {
            return defaultValue;
        }
    }

    removeSession(key) {
        sessionStorage.removeItem(this.getKey(key));
    }
}

export const storage = new SecureStorage('govportal');

// Session management
export class SessionManager {
    constructor() {
        this.sessionKey = 'user_session';
        this.refreshInterval = null;
    }

    startSession(userData, token) {
        const session = {
            user: userData,
            token,
            startedAt: new Date().toISOString(),
            lastActivity: Date.now(),
            expiresAt: Date.now() + (15 * 60 * 1000) // 15 minutes
        };

        storage.setItem(this.sessionKey, session, {
            ttl: 15 * 60, // 15 minutes in seconds
            metadata: { secure: true }
        });

        this.startActivityMonitoring();
        this.startAutoRefresh();
    }

    getSession() {
        return storage.getItem(this.sessionKey);
    }

    updateActivity() {
        const session = this.getSession();
        if (session) {
            session.lastActivity = Date.now();
            session.expiresAt = Date.now() + (15 * 60 * 1000);
            storage.setItem(this.sessionKey, session, {
                ttl: 15 * 60,
                metadata: { secure: true }
            });
        }
    }

    endSession() {
        storage.removeItem(this.sessionKey);
        this.stopAutoRefresh();
        
        // Clear all session-related data
        ['auth_token', 'user_preferences', 'temp_data'].forEach(key => {
            storage.removeItem(key);
        });
    }

    startActivityMonitoring() {
        // Track user activity
        const activityEvents = ['mousedown', 'keydown', 'scroll', 'touchstart'];
        
        activityEvents.forEach(event => {
            document.addEventListener(event, () => this.updateActivity(), { passive: true });
        });
    }

    startAutoRefresh() {
        // Refresh session every 5 minutes if active
        this.refreshInterval = setInterval(() => {
            const session = this.getSession();
            if (session && Date.now() - session.lastActivity < 5 * 60 * 1000) {
                this.updateActivity();
            }
        }, 5 * 60 * 1000);
    }

    stopAutoRefresh() {
        if (this.refreshInterval) {
            clearInterval(this.refreshInterval);
            this.refreshInterval = null;
        }
    }

    isSessionValid() {
        const session = this.getSession();
        if (!session) return false;

        const now = Date.now();
        const timeSinceLastActivity = now - session.lastActivity;
        
        // Session expires after 15 minutes of inactivity
        return timeSinceLastActivity < 15 * 60 * 1000;
    }
}

export const sessionManager = new SessionManager();