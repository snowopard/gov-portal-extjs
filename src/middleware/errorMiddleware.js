// src/middleware/errorMiddleware.js
import { errorHandler } from '../utils/errorHandler';

export const errorMiddleware = (store) => (next) => (action) => {
    try {
        return next(action);
    } catch (error) {
        console.error('Error in middleware:', error);
        
        // Handle the error
        const errorInfo = errorHandler.handleError(error, 'Redux Middleware');
        
        // Dispatch error action
        store.dispatch({
            type: 'MIDDLEWARE_ERROR',
            payload: {
                error: errorInfo,
                originalAction: action,
                timestamp: new Date().toISOString()
            }
        });
        
        // Re-throw if it's a critical error
        if (errorInfo.severity === 'error') {
            throw error;
        }
    }
};