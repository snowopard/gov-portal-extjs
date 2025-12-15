// src/middleware/authMiddleware.js
export const authMiddleware = (store) => (next) => (action) => {
    // Check if action requires authentication
    if (action.meta?.requiresAuth) {
        const state = store.getState();
        
        if (!state.auth?.isAuthenticated) {
            console.warn('Authentication required for action:', action.type);
            
            // Dispatch auth required action
            store.dispatch({
                type: 'AUTH_REQUIRED',
                payload: { 
                    action: action.type,
                    message: 'Authentication required'
                }
            });
            
            // Don't proceed with the original action
            return;
        }
        
        // Check permissions if specified
        if (action.meta?.requiredPermissions) {
            const hasPermission = action.meta.requiredPermissions.every(
                perm => state.auth.user?.permissions?.includes(perm)
            );
            
            if (!hasPermission) {
                console.warn('Insufficient permissions for action:', action.type);
                
                store.dispatch({
                    type: 'PERMISSION_DENIED',
                    payload: { 
                        action: action.type,
                        requiredPermissions: action.meta.requiredPermissions
                    }
                });
                
                return;
            }
        }
    }
    
    // Check if action is allowed in offline mode
    if (store.getState().app.isOffline && action.meta?.onlineOnly) {
        console.warn('Action requires online connection:', action.type);
        
        store.dispatch({
            type: 'OFFLINE_ACTION_BLOCKED',
            payload: { 
                action: action.type,
                message: 'This action requires an internet connection'
            }
        });
        
        return;
    }
    
    return next(action);
};