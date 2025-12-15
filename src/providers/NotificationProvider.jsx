// src/providers/NotificationProvider.jsx
import React, { createContext, useState, useContext, useCallback } from 'react';

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
    const [notifications, setNotifications] = useState([]);

    const showNotification = useCallback((notification) => {
        const id = Date.now().toString();
        const newNotification = {
            id,
            title: notification.title || 'Notification',
            message: notification.message,
            type: notification.type || 'info',
            duration: notification.duration || 5000,
            timestamp: new Date()
        };

        setNotifications(prev => [...prev, newNotification]);

        // Auto remove after duration
        if (newNotification.duration > 0) {
            setTimeout(() => {
                removeNotification(id);
            }, newNotification.duration);
        }

        return id;
    }, []);

    const removeNotification = useCallback((id) => {
        setNotifications(prev => prev.filter(notification => notification.id !== id));
    }, []);

    const clearNotifications = useCallback(() => {
        setNotifications([]);
    }, []);

    const showSuccess = useCallback((message, title = 'Success') => {
        return showNotification({ title, message, type: 'success' });
    }, [showNotification]);

    const showError = useCallback((message, title = 'Error') => {
        return showNotification({ title, message, type: 'error' });
    }, [showNotification]);

    const showWarning = useCallback((message, title = 'Warning') => {
        return showNotification({ title, message, type: 'warning' });
    }, [showNotification]);

    const showInfo = useCallback((message, title = 'Info') => {
        return showNotification({ title, message, type: 'info' });
    }, [showNotification]);

    const value = {
        notifications,
        showNotification,
        removeNotification,
        clearNotifications,
        showSuccess,
        showError,
        showWarning,
        showInfo
    };

    return (
        <NotificationContext.Provider value={value}>
            {children}
            <NotificationContainer />
        </NotificationContext.Provider>
    );
};

const NotificationContainer = () => {
    const { notifications, removeNotification } = useContext(NotificationContext);

    if (notifications.length === 0) return null;

    return (
        <div className="notification-container">
            {notifications.map(notification => (
                <NotificationItem
                    key={notification.id}
                    notification={notification}
                    onClose={() => removeNotification(notification.id)}
                />
            ))}
        </div>
    );
};

const NotificationItem = ({ notification, onClose }) => {
    const { title, message, type } = notification;

    return (
        <div className={`notification notification-${type}`}>
            <div className="notification-header">
                <span className="notification-title">{title}</span>
                <button className="notification-close" onClick={onClose}>×</button>
            </div>
            <div className="notification-body">{message}</div>
        </div>
    );
};

export const useNotification = () => {
    const context = useContext(NotificationContext);
    if (!context) {
        throw new Error('useNotification must be used within a NotificationProvider');
    }
    return context;
};