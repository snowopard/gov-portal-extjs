// src/hooks/useWebSocket.js
import { useState, useEffect, useRef, useCallback } from 'react';
import { logger } from '../utils/logger';
import { storage } from '../utils/storage';

export const useWebSocket = (url, options = {}) => {
    const [isConnected, setIsConnected] = useState(false);
    const [messages, setMessages] = useState([]);
    const [error, setError] = useState(null);
    
    const wsRef = useRef(null);
    const reconnectTimeoutRef = useRef(null);
    const pingIntervalRef = useRef(null);
    
    const {
        autoConnect = true,
        reconnect = true,
        reconnectInterval = 5000,
        maxReconnectAttempts = 10,
        onMessage,
        onConnect,
        onDisconnect,
        onError
    } = options;
    
    const connect = useCallback(() => {
        if (wsRef.current?.readyState === WebSocket.OPEN) {
            logger.debug('WebSocket already connected');
            return;
        }
        
        try {
            const token = storage.getItem('access_token');
            const wsUrl = token ? `${url}?token=${token}` : url;
            
            wsRef.current = new WebSocket(wsUrl);
            
            wsRef.current.onopen = (event) => {
                logger.info('WebSocket connected', { url });
                setIsConnected(true);
                setError(null);
                
                // Start ping interval
                pingIntervalRef.current = setInterval(() => {
                    if (wsRef.current?.readyState === WebSocket.OPEN) {
                        wsRef.current.send(JSON.stringify({ type: 'ping' }));
                    }
                }, 30000);
                
                if (onConnect) onConnect(event);
            };
            
            wsRef.current.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    logger.debug('WebSocket message received', { data });
                    
                    // Handle pong
                    if (data.type === 'pong') return;
                    
                    // Add to messages
                    setMessages(prev => [...prev.slice(-99), data]); // Keep last 100 messages
                    
                    // Call custom handler
                    if (onMessage) onMessage(data);
                } catch (err) {
                    logger.error('Failed to parse WebSocket message:', err);
                }
            };
            
            wsRef.current.onclose = (event) => {
                logger.info('WebSocket disconnected', { code: event.code, reason: event.reason });
                setIsConnected(false);
                
                // Clear ping interval
                if (pingIntervalRef.current) {
                    clearInterval(pingIntervalRef.current);
                    pingIntervalRef.current = null;
                }
                
                // Attempt reconnect
                if (reconnect && event.code !== 1000) { // 1000 = normal closure
                    if (reconnectTimeoutRef.current) {
                        clearTimeout(reconnectTimeoutRef.current);
                    }
                    
                    reconnectTimeoutRef.current = setTimeout(() => {
                        logger.debug('Attempting WebSocket reconnection');
                        connect();
                    }, reconnectInterval);
                }
                
                if (onDisconnect) onDisconnect(event);
            };
            
            wsRef.current.onerror = (event) => {
                const error = new Error('WebSocket error');
                logger.error('WebSocket error', { error: event.error });
                setError(error);
                if (onError) onError(error);
            };
            
        } catch (err) {
            logger.error('Failed to create WebSocket:', err);
            setError(err);
        }
    }, [url, reconnect, reconnectInterval, onMessage, onConnect, onDisconnect, onError]);
    
    const disconnect = useCallback((code = 1000, reason = 'User requested') => {
        if (wsRef.current) {
            wsRef.current.close(code, reason);
        }
        
        if (reconnectTimeoutRef.current) {
            clearTimeout(reconnectTimeoutRef.current);
            reconnectTimeoutRef.current = null;
        }
        
        if (pingIntervalRef.current) {
            clearInterval(pingIntervalRef.current);
            pingIntervalRef.current = null;
        }
    }, []);
    
    const send = useCallback((data) => {
        if (wsRef.current?.readyState === WebSocket.OPEN) {
            const message = typeof data === 'string' ? data : JSON.stringify(data);
            wsRef.current.send(message);
            return true;
        }
        
        logger.warn('Cannot send message - WebSocket not connected');
        return false;
    }, []);
    
    // Auto-connect on mount
    useEffect(() => {
        if (autoConnect) {
            connect();
        }
        
        return () => {
            disconnect();
        };
    }, [autoConnect, connect, disconnect]);
    
    // Reconnect on visibility change
    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible' && !isConnected) {
                logger.debug('Page became visible, attempting reconnect');
                connect();
            }
        };
        
        document.addEventListener('visibilitychange', handleVisibilityChange);
        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, [isConnected, connect]);
    
    // Security events listener
    useEffect(() => {
        const handleSecurityEvents = (data) => {
            if (data.type === 'security_alert') {
                logger.securityEvent('websocket_security_alert', data);
                
                // Show notification
                window.dispatchEvent(new CustomEvent('security-alert', {
                    detail: {
                        title: 'Security Alert',
                        message: data.message,
                        severity: data.severity,
                        timestamp: data.timestamp
                    }
                }));
            }
        };
        
        if (onMessage) {
            const originalOnMessage = onMessage;
            options.onMessage = (data) => {
                originalOnMessage(data);
                handleSecurityEvents(data);
            };
        } else {
            options.onMessage = handleSecurityEvents;
        }
    }, [onMessage]);
    
    return {
        isConnected,
        messages,
        error,
        connect,
        disconnect,
        send,
        ws: wsRef.current
    };
};