// src/middleware/loggingMiddleware.js
import { logger } from '../utils/logger';

export const loggingMiddleware = (store) => (next) => (action) => {
    const prevState = store.getState();
    const result = next(action);
    const nextState = store.getState();
    
    // Log state changes for debugging
    if (process.env.NODE_ENV === 'development') {
        console.groupCollapsed(`Action: ${action.type}`);
        console.log('Previous State:', prevState);
        console.log('Action:', action);
        console.log('Next State:', nextState);
        console.groupEnd();
    }
    
    // Log specific actions to security log
    const securityActions = [
        'LOGIN_SUCCESS',
        'LOGIN_FAILURE',
        'LOGOUT',
        'ACCESS_DENIED',
        'DATA_EXPORT',
        'POLICY_CHANGE'
    ];
    
    if (securityActions.includes(action.type)) {
        logger.securityEvent(`action_${action.type.toLowerCase()}`, {
            action: action.type,
            payload: action.payload,
            timestamp: new Date().toISOString()
        });
    }
    
    // Log errors
    if (action.type.includes('ERROR') || action.type.includes('FAILURE')) {
        logger.error('Action Error', {
            action: action.type,
            payload: action.payload,
            state: nextState
        });
    }
    
    return result;
};