// src/utils/api.js
import { logger } from './logger';
import { errorHandler } from './errorHandler';
import { storage, sessionManager } from './storage';

class ApiClient {
    constructor(baseURL) {
        this.baseURL = baseURL || process.env.VITE_API_BASE_URL || 'https://api.govsecure.local/v1';
        this.defaultHeaders = {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        };
        this.requestQueue = [];
        this.isRefreshingToken = false;
        this.failedQueue = [];
    }

    setAuthToken(token) {
        if (token) {
            this.defaultHeaders['Authorization'] = `Bearer ${token}`;
        } else {
            delete this.defaultHeaders['Authorization'];
        }
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const method = options.method || 'GET';
        const headers = { ...this.defaultHeaders, ...options.headers };
        const timeout = options.timeout || 30000;
        
        const config = {
            method,
            headers,
            signal: AbortSignal.timeout(timeout),
            ...options
        };

        // Remove Content-Type for FormData
        if (options.body instanceof FormData) {
            delete config.headers['Content-Type'];
        }

        try {
            logger.debug(`API Request: ${method} ${url}`, { headers: config.headers });
            
            const response = await fetch(url, config);
            await this.handleResponse(response);
            
            const data = await response.json();
            logger.debug(`API Response: ${method} ${url}`, { status: response.status, data });
            
            return data;
        } catch (error) {
            return this.handleError(error, { endpoint, method, config });
        }
    }

    async handleResponse(response) {
        if (response.ok) {
            return;
        }

        const errorText = await response.text();
        let errorData;
        
        try {
            errorData = JSON.parse(errorText);
        } catch {
            errorData = { message: errorText };
        }

        const error = new Error(errorData.message || `HTTP ${response.status}`);
        error.status = response.status;
        error.data = errorData;

        switch (response.status) {
            case 401:
                error.name = 'AuthenticationError';
                await this.handleUnauthorized();
                break;
            case 403:
                error.name = 'AuthorizationError';
                break;
            case 404:
                error.name = 'NotFoundError';
                break;
            case 429:
                error.name = 'RateLimitError';
                break;
            case 400:
                error.name = 'ValidationError';
                break;
            default:
                error.name = 'ApiError';
        }

        throw error;
    }

    async handleUnauthorized() {
        // Don't trigger multiple refresh attempts
        if (this.isRefreshingToken) {
            return new Promise((resolve, reject) => {
                this.failedQueue.push({ resolve, reject });
            });
        }

        this.isRefreshingToken = true;

        try {
            const refreshToken = storage.getItem('refresh_token');
            if (!refreshToken) {
                throw new Error('No refresh token available');
            }

            const response = await fetch(`${this.baseURL}/auth/refresh`, {
                method: 'POST',
                headers: this.defaultHeaders,
                body: JSON.stringify({ refresh_token: refreshToken })
            });

            if (!response.ok) {
                throw new Error('Token refresh failed');
            }

            const data = await response.json();
            
            // Update tokens
            this.setAuthToken(data.access_token);
            storage.setItem('access_token', data.access_token, { ttl: 15 * 60 });
            if (data.refresh_token) {
                storage.setItem('refresh_token', data.refresh_token, { ttl: 7 * 24 * 60 * 60 });
            }

            // Retry failed requests
            this.failedQueue.forEach(({ resolve, reject }) => {
                this.request(...arguments)
                    .then(resolve)
                    .catch(reject);
            });

            this.failedQueue = [];
            this.isRefreshingToken = false;

            return data;
        } catch (error) {
            this.isRefreshingToken = false;
            this.failedQueue.forEach(({ reject }) => reject(error));
            this.failedQueue = [];
            
            // Clear session and redirect to login
            sessionManager.endSession();
            window.location.href = '/login';
            
            throw error;
        }
    }

    handleError(error, context) {
        logger.error('API Error', { error, context });
        
        if (error.name === 'TimeoutError') {
            const timeoutError = new Error('Request timeout');
            timeoutError.name = 'TimeoutError';
            errorHandler.handleError(timeoutError, 'API Request');
            throw timeoutError;
        }

        if (error.name === 'NetworkError') {
            const networkError = new Error('Network connection failed');
            networkError.name = 'NetworkError';
            errorHandler.handleError(networkError, 'API Request');
            throw networkError;
        }

        // Already handled by handleResponse
        if (error.name.includes('Error')) {
            errorHandler.handleError(error, 'API Request');
            throw error;
        }

        // Unknown error
        const unknownError = new Error('An unexpected error occurred');
        unknownError.name = 'UnknownError';
        unknownError.originalError = error;
        errorHandler.handleError(unknownError, 'API Request');
        throw unknownError;
    }

    // Convenience methods
    get(endpoint, options = {}) {
        return this.request(endpoint, { ...options, method: 'GET' });
    }

    post(endpoint, data, options = {}) {
        return this.request(endpoint, {
            ...options,
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    put(endpoint, data, options = {}) {
        return this.request(endpoint, {
            ...options,
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }

    patch(endpoint, data, options = {}) {
        return this.request(endpoint, {
            ...options,
            method: 'PATCH',
            body: JSON.stringify(data)
        });
    }

    delete(endpoint, options = {}) {
        return this.request(endpoint, { ...options, method: 'DELETE' });
    }

    // File upload
    upload(endpoint, file, options = {}) {
        const formData = new FormData();
        formData.append('file', file);
        
        return this.request(endpoint, {
            ...options,
            method: 'POST',
            body: formData
        });
    }

    // Batch requests
    async batch(requests) {
        const results = await Promise.allSettled(
            requests.map(req => this.request(req.endpoint, req.options))
        );

        return results.map((result, index) => ({
            request: requests[index],
            status: result.status,
            data: result.status === 'fulfilled' ? result.value : result.reason
        }));
    }

    // Cancel request
    createCancelToken() {
        const controller = new AbortController();
        return {
            cancel: () => controller.abort(),
            signal: controller.signal
        };
    }
}

// Singleton instance
export const api = new ApiClient();

// API endpoints
export const API_ENDPOINTS = {
    // Authentication
    AUTH: {
        LOGIN: '/auth/login',
        LOGOUT: '/auth/logout',
        REFRESH: '/auth/refresh',
        PROFILE: '/auth/profile'
    },
    
    // Citizen Data
    CITIZEN: {
        LIST: '/citizens',
        DETAIL: '/citizens/:id',
        SEARCH: '/citizens/search',
        EXPORT: '/citizens/export',
        STATS: '/citizens/stats'
    },
    
    // Anonymization
    ANONYMIZATION: {
        PROCESS: '/anonymization/process',
        BATCH: '/anonymization/batch',
        STATUS: '/anonymization/status/:id',
        PREVIEW: '/anonymization/preview'
    },
    
    // Access Requests
    REQUESTS: {
        LIST: '/requests',
        CREATE: '/requests',
        DETAIL: '/requests/:id',
        APPROVE: '/requests/:id/approve',
        REJECT: '/requests/:id/reject',
        STATS: '/requests/stats'
    },
    
    // Security
    SECURITY: {
        LOGS: '/security/logs',
        ALERTS: '/security/alerts',
        DEVICES: '/security/devices',
        COMPLIANCE: '/security/compliance'
    },
    
    // Policies
    POLICIES: {
        LIST: '/policies',
        CREATE: '/policies',
        DETAIL: '/policies/:id',
        EXECUTE: '/policies/:id/execute',
        COMPLIANCE: '/policies/compliance'
    },
    
    // Audit
    AUDIT: {
        LOGS: '/audit/logs',
        REPORTS: '/audit/reports',
        GENERATE: '/audit/reports/generate'
    }
};