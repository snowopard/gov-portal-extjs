// src/utils/errorHandler.js
export class AppError extends Error {
    constructor(message, code = 'APP_ERROR', statusCode = 500) {
        super(message);
        this.name = 'AppError';
        this.code = code;
        this.statusCode = statusCode;
        this.timestamp = new Date().toISOString();
        this.isOperational = true;
    }
}

export class ValidationError extends AppError {
    constructor(message, field = null) {
        super(message, 'VALIDATION_ERROR', 400);
        this.field = field;
    }
}

export class AuthorizationError extends AppError {
    constructor(message = 'Unauthorized access') {
        super(message, 'AUTHORIZATION_ERROR', 403);
    }
}

export class AuthenticationError extends AppError {
    constructor(message = 'Authentication failed') {
        super(message, 'AUTHENTICATION_ERROR', 401);
    }
}

export class NotFoundError extends AppError {
    constructor(resource = 'Resource') {
        super(`${resource} not found`, 'NOT_FOUND_ERROR', 404);
        this.resource = resource;
    }
}

export class RateLimitError extends AppError {
    constructor(message = 'Too many requests') {
        super(message, 'RATE_LIMIT_ERROR', 429);
    }
}

export const errorHandler = {
    handleError: (error, context = '') => {
        console.error(`[ERROR HANDLER${context ? ` - ${context}` : ''}]`, {
            name: error.name,
            message: error.message,
            code: error.code,
            stack: error.stack,
            timestamp: new Date().toISOString()
        });

        // Categorize error
        if (error.isOperational) {
            return this.handleOperationalError(error);
        } else {
            return this.handleProgrammaticError(error);
        }
    },

    handleOperationalError: (error) => {
        // These are expected errors that we handle gracefully
        const errorMap = {
            'VALIDATION_ERROR': {
                title: 'Validation Error',
                message: error.message,
                severity: 'warning'
            },
            'AUTHORIZATION_ERROR': {
                title: 'Access Denied',
                message: 'You do not have permission to perform this action.',
                severity: 'error'
            },
            'AUTHENTICATION_ERROR': {
                title: 'Authentication Failed',
                message: 'Please login again to continue.',
                severity: 'error',
                action: 'redirectToLogin'
            },
            'NOT_FOUND_ERROR': {
                title: 'Not Found',
                message: error.message,
                severity: 'info'
            },
            'RATE_LIMIT_ERROR': {
                title: 'Too Many Requests',
                message: 'Please wait a moment before trying again.',
                severity: 'warning'
            },
            'NETWORK_ERROR': {
                title: 'Network Error',
                message: 'Unable to connect to the server. Please check your connection.',
                severity: 'error'
            }
        };

        return errorMap[error.code] || {
            title: 'Application Error',
            message: error.message,
            severity: 'error'
        };
    },

    handleProgrammaticError: (error) => {
        // These are unexpected errors - log them and show generic message
        console.error('Programmatic Error:', error);
        
        return {
            title: 'System Error',
            message: 'An unexpected error occurred. Our team has been notified.',
            severity: 'error',
            showReportButton: true
        };
    },

    handleNetworkError: (error) => {
        if (!navigator.onLine) {
            return {
                title: 'Offline',
                message: 'You are currently offline. Please check your connection.',
                severity: 'warning',
                showRetryButton: true
            };
        }

        if (error.message.includes('timeout')) {
            return {
                title: 'Request Timeout',
                message: 'The request took too long to complete.',
                severity: 'warning',
                showRetryButton: true
            };
        }

        return {
            title: 'Network Error',
            message: 'Unable to connect to the server. Please try again later.',
            severity: 'error',
            showRetryButton: true
        };
    },

    showErrorToast: (errorInfo, options = {}) => {
        const { title, message, severity } = errorInfo;
        
        // This would integrate with your UI notification system
        console.log(`[${severity.toUpperCase()}] ${title}: ${message}`);
        
        // In a real app, you would show a toast notification
        const toast = {
            title,
            message,
            severity,
            duration: options.duration || 5000,
            showClose: true
        };

        // Dispatch event or call notification service
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('show-notification', { 
                detail: toast 
            }));
        }
    },

    wrapApiCall: async (apiCall, context = '') => {
        try {
            return await apiCall();
        } catch (error) {
            const errorInfo = this.handleError(error, context);
            this.showErrorToast(errorInfo);
            throw error;
        }
    }
};

// Global error handler for unhandled promise rejections
if (typeof window !== 'undefined') {
    window.addEventListener('unhandledrejection', (event) => {
        event.preventDefault();
        errorHandler.handleError(event.reason, 'Unhandled Promise Rejection');
    });

    window.addEventListener('error', (event) => {
        event.preventDefault();
        errorHandler.handleError(event.error, 'Global Error');
    });
}