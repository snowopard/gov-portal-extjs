// src/hooks/useAuth.js
import { useState, useEffect, useCallback } from 'react';
import { api, API_ENDPOINTS } from '../utils/api';
import { storage, sessionManager } from '../utils/storage';
import { logger } from '../utils/logger';
import { errorHandler } from '../utils/errorHandler';

export const useAuth = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        checkAuth();
        
        // Listen for storage changes (other tabs)
        const handleStorageChange = (e) => {
            if (e.key === 'govportal:user_session') {
                checkAuth();
            }
        };
        
        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, []);

    const checkAuth = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            
            // Check if we have a valid session
            if (!sessionManager.isSessionValid()) {
                setUser(null);
                setLoading(false);
                return;
            }

            const session = sessionManager.getSession();
            if (session?.user) {
                setUser(session.user);
                api.setAuthToken(session.token);
            } else {
                // Try to refresh the session
                await refreshSession();
            }
        } catch (err) {
            logger.error('Auth check failed:', err);
            setError(err);
            setUser(null);
        } finally {
            setLoading(false);
        }
    }, []);

    const login = useCallback(async (credentials) => {
        try {
            setLoading(true);
            setError(null);
            
            logger.securityEvent('login_attempt', { username: credentials.username });
            
            const response = await api.post(API_ENDPOINTS.AUTH.LOGIN, credentials);
            
            if (response.success && response.data) {
                const { user, token, refresh_token } = response.data;
                
                // Start session
                sessionManager.startSession(user, token);
                
                // Store tokens
                storage.setItem('access_token', token, { ttl: 15 * 60 });
                if (refresh_token) {
                    storage.setItem('refresh_token', refresh_token, { ttl: 7 * 24 * 60 * 60 });
                }
                
                // Set API auth header
                api.setAuthToken(token);
                
                // Update state
                setUser(user);
                
                logger.securityEvent('login_success', { userId: user.id, username: user.username });
                return { success: true, user };
            } else {
                throw new Error(response.message || 'Login failed');
            }
        } catch (err) {
            logger.securityEvent('login_failed', { 
                username: credentials.username, 
                error: err.message 
            });
            
            const errorInfo = errorHandler.handleError(err, 'Login');
            setError(errorInfo);
            return { success: false, error: errorInfo };
        } finally {
            setLoading(false);
        }
    }, []);

    const logout = useCallback(async () => {
        try {
            // Call logout API if we have a token
            const session = sessionManager.getSession();
            if (session?.token) {
                await api.post(API_ENDPOINTS.AUTH.LOGOUT, {}, {
                    headers: { Authorization: `Bearer ${session.token}` }
                });
            }
            
            logger.securityEvent('logout', { userId: user?.id });
        } catch (err) {
            logger.error('Logout API call failed:', err);
        } finally {
            // Clear local session regardless of API call result
            sessionManager.endSession();
            api.setAuthToken(null);
            setUser(null);
            setError(null);
        }
    }, [user]);

    const refreshSession = useCallback(async () => {
        try {
            const refreshToken = storage.getItem('refresh_token');
            if (!refreshToken) {
                throw new Error('No refresh token');
            }

            const response = await api.post(API_ENDPOINTS.AUTH.REFRESH, {
                refresh_token: refreshToken
            });

            if (response.success && response.data) {
                const { user, token, refresh_token } = response.data;
                
                // Update session
                sessionManager.startSession(user, token);
                
                // Update tokens
                storage.setItem('access_token', token, { ttl: 15 * 60 });
                if (refresh_token) {
                    storage.setItem('refresh_token', refresh_token, { ttl: 7 * 24 * 60 * 60 });
                }
                
                // Update API auth header
                api.setAuthToken(token);
                
                // Update state
                setUser(user);
                
                return { success: true, user };
            }
        } catch (err) {
            logger.error('Session refresh failed:', err);
            logout();
            return { success: false, error: err };
        }
    }, [logout]);

    const updateProfile = useCallback(async (profileData) => {
        try {
            setLoading(true);
            setError(null);
            
            const response = await api.put(API_ENDPOINTS.AUTH.PROFILE, profileData);
            
            if (response.success && response.data) {
                const updatedUser = response.data;
                
                // Update session
                const session = sessionManager.getSession();
                if (session) {
                    session.user = { ...session.user, ...updatedUser };
                    sessionManager.startSession(session.user, session.token);
                }
                
                // Update state
                setUser(prev => ({ ...prev, ...updatedUser }));
                
                return { success: true, user: updatedUser };
            } else {
                throw new Error(response.message || 'Profile update failed');
            }
        } catch (err) {
            const errorInfo = errorHandler.handleError(err, 'Profile Update');
            setError(errorInfo);
            return { success: false, error: errorInfo };
        } finally {
            setLoading(false);
        }
    }, []);

    const hasPermission = useCallback((permission, resource = null) => {
        if (!user) return false;
        
        // Check admin role
        if (user.role === 'admin') return true;
        
        // Check specific permissions
        if (user.permissions) {
            if (resource) {
                return user.permissions[resource]?.includes(permission) || false;
            }
            return user.permissions.includes(permission) || false;
        }
        
        return false;
    }, [user]);

    const hasRole = useCallback((role) => {
        if (!user) return false;
        return user.role === role;
    }, [user]);

    return {
        user,
        loading,
        error,
        login,
        logout,
        refreshSession,
        updateProfile,
        hasPermission,
        hasRole,
        isAuthenticated: !!user
    };
};