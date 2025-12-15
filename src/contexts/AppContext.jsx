// src/contexts/AppContext.jsx
import React, { createContext, useContext, useReducer, useCallback } from 'react';
import { logger } from '../utils/logger';

const AppContext = createContext(null);

const initialState = {
    isLoading: false,
    isOffline: false,
    lastSync: null,
    pendingOperations: [],
    uiState: {
        sidebarCollapsed: false,
        currentModule: 'dashboard',
        viewMode: 'grid',
        filters: {},
        sortBy: null
    },
    userPreferences: {
        theme: 'light',
        language: 'en',
        notifications: true,
        autoRefresh: true,
        pageSize: 50
    },
    dataCache: {},
    errors: []
};

function appReducer(state, action) {
    logger.debug('App State Update', { action, prevState: state });

    switch (action.type) {
        case 'SET_LOADING':
            return {
                ...state,
                isLoading: action.payload
            };
        
        case 'SET_OFFLINE':
            return {
                ...state,
                isOffline: action.payload,
                lastSync: action.payload ? state.lastSync : new Date().toISOString()
            };
        
        case 'ADD_PENDING_OPERATION':
            return {
                ...state,
                pendingOperations: [...state.pendingOperations, action.payload]
            };
        
        case 'REMOVE_PENDING_OPERATION':
            return {
                ...state,
                pendingOperations: state.pendingOperations.filter(op => op.id !== action.payload)
            };
        
        case 'TOGGLE_SIDEBAR':
            return {
                ...state,
                uiState: {
                    ...state.uiState,
                    sidebarCollapsed: !state.uiState.sidebarCollapsed
                }
            };
        
        case 'SET_CURRENT_MODULE':
            return {
                ...state,
                uiState: {
                    ...state.uiState,
                    currentModule: action.payload
                }
            };
        
        case 'SET_VIEW_MODE':
            return {
                ...state,
                uiState: {
                    ...state.uiState,
                    viewMode: action.payload
                }
            };
        
        case 'SET_FILTERS':
            return {
                ...state,
                uiState: {
                    ...state.uiState,
                    filters: action.payload
                }
            };
        
        case 'SET_SORT_BY':
            return {
                ...state,
                uiState: {
                    ...state.uiState,
                    sortBy: action.payload
                }
            };
        
        case 'UPDATE_USER_PREFERENCES':
            return {
                ...state,
                userPreferences: {
                    ...state.userPreferences,
                    ...action.payload
                }
            };
        
        case 'CACHE_DATA':
            return {
                ...state,
                dataCache: {
                    ...state.dataCache,
                    [action.payload.key]: {
                        data: action.payload.data,
                        timestamp: new Date().toISOString(),
                        ttl: action.payload.ttl
                    }
                }
            };
        
        case 'REMOVE_CACHED_DATA':
            const newCache = { ...state.dataCache };
            delete newCache[action.payload];
            return {
                ...state,
                dataCache: newCache
            };
        
        case 'ADD_ERROR':
            return {
                ...state,
                errors: [...state.errors.slice(-9), action.payload] // Keep last 10 errors
            };
        
        case 'CLEAR_ERRORS':
            return {
                ...state,
                errors: []
            };
        
        case 'SYNC_COMPLETE':
            return {
                ...state,
                lastSync: new Date().toISOString(),
                pendingOperations: []
            };
        
        default:
            return state;
    }
}

export const AppProvider = ({ children }) => {
    const [state, dispatch] = useReducer(appReducer, initialState);

    // Actions
    const setLoading = useCallback((isLoading) => {
        dispatch({ type: 'SET_LOADING', payload: isLoading });
    }, []);

    const setOffline = useCallback((isOffline) => {
        dispatch({ type: 'SET_OFFLINE', payload: isOffline });
    }, []);

    const addPendingOperation = useCallback((operation) => {
        const opWithId = {
            ...operation,
            id: Date.now().toString(),
            timestamp: new Date().toISOString()
        };
        dispatch({ type: 'ADD_PENDING_OPERATION', payload: opWithId });
        return opWithId.id;
    }, []);

    const removePendingOperation = useCallback((operationId) => {
        dispatch({ type: 'REMOVE_PENDING_OPERATION', payload: operationId });
    }, []);

    const toggleSidebar = useCallback(() => {
        dispatch({ type: 'TOGGLE_SIDEBAR' });
    }, []);

    const setCurrentModule = useCallback((module) => {
        dispatch({ type: 'SET_CURRENT_MODULE', payload: module });
    }, []);

    const setViewMode = useCallback((mode) => {
        dispatch({ type: 'SET_VIEW_MODE', payload: mode });
    }, []);

    const setFilters = useCallback((filters) => {
        dispatch({ type: 'SET_FILTERS', payload: filters });
    }, []);

    const setSortBy = useCallback((sortBy) => {
        dispatch({ type: 'SET_SORT_BY', payload: sortBy });
    }, []);

    const updateUserPreferences = useCallback((preferences) => {
        dispatch({ type: 'UPDATE_USER_PREFERENCES', payload: preferences });
    }, []);

    const cacheData = useCallback((key, data, ttl = 300) => {
        dispatch({ 
            type: 'CACHE_DATA', 
            payload: { key, data, ttl } 
        });
    }, []);

    const getCachedData = useCallback((key) => {
        const cached = state.dataCache[key];
        if (!cached) return null;

        const now = new Date();
        const cachedTime = new Date(cached.timestamp);
        const age = (now - cachedTime) / 1000; // Age in seconds

        if (age > cached.ttl) {
            dispatch({ type: 'REMOVE_CACHED_DATA', payload: key });
            return null;
        }

        return cached.data;
    }, [state.dataCache]);

    const addError = useCallback((error) => {
        const errorWithId = {
            ...error,
            id: Date.now().toString(),
            timestamp: new Date().toISOString()
        };
        dispatch({ type: 'ADD_ERROR', payload: errorWithId });
        return errorWithId.id;
    }, []);

    const clearErrors = useCallback(() => {
        dispatch({ type: 'CLEAR_ERRORS' });
    }, []);

    const syncComplete = useCallback(() => {
        dispatch({ type: 'SYNC_COMPLETE' });
    }, []);

    // Network status monitoring
    React.useEffect(() => {
        const handleOnline = () => {
            setOffline(false);
            logger.info('Application online');
        };

        const handleOffline = () => {
            setOffline(true);
            logger.warn('Application offline');
        };

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        // Initial check
        setOffline(!navigator.onLine);

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, [setOffline]);

    // Auto-sync when coming back online
    React.useEffect(() => {
        if (!state.isOffline && state.pendingOperations.length > 0) {
            logger.info('Sync pending operations after coming online', {
                count: state.pendingOperations.length
            });
            // In a real app, this would trigger a sync operation
            syncComplete();
        }
    }, [state.isOffline, state.pendingOperations.length, syncComplete]);

    const value = {
        state,
        actions: {
            setLoading,
            setOffline,
            addPendingOperation,
            removePendingOperation,
            toggleSidebar,
            setCurrentModule,
            setViewMode,
            setFilters,
            setSortBy,
            updateUserPreferences,
            cacheData,
            getCachedData,
            addError,
            clearErrors,
            syncComplete
        }
    };

    return (
        <AppContext.Provider value={value}>
            {children}
        </AppContext.Provider>
    );
};

export const useAppContext = () => {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useAppContext must be used within an AppProvider');
    }
    return context;
};