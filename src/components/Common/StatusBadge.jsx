// src/components/Common/StatusBadge.jsx
import React from 'react';

const StatusBadge = ({ status, text, size = 'medium', showIcon = true }) => {
    const statusConfig = {
        pending: {
            bgColor: '#fff3cd',
            textColor: '#856404',
            icon: '⏳',
            label: 'Pending'
        },
        approved: {
            bgColor: '#d4edda',
            textColor: '#155724',
            icon: '✓',
            label: 'Approved'
        },
        rejected: {
            bgColor: '#f8d7da',
            textColor: '#721c24',
            icon: '✗',
            label: 'Rejected'
        },
        completed: {
            bgColor: '#d1ecf1',
            textColor: '#0c5460',
            icon: '✓',
            label: 'Completed'
        },
        'in-progress': {
            bgColor: '#cce5ff',
            textColor: '#004085',
            icon: '⏳',
            label: 'In Progress'
        },
        draft: {
            bgColor: '#e2e3e5',
            textColor: '#383d41',
            icon: '📝',
            label: 'Draft'
        },
        active: {
            bgColor: '#d4edda',
            textColor: '#155724',
            icon: '●',
            label: 'Active'
        },
        inactive: {
            bgColor: '#f8d7da',
            textColor: '#721c24',
            icon: '○',
            label: 'Inactive'
        },
        warning: {
            bgColor: '#fff3cd',
            textColor: '#856404',
            icon: '⚠',
            label: 'Warning'
        },
        error: {
            bgColor: '#f8d7da',
            textColor: '#721c24',
            icon: '⚠',
            label: 'Error'
        },
        success: {
            bgColor: '#d4edda',
            textColor: '#155724',
            icon: '✓',
            label: 'Success'
        }
    };

    const config = statusConfig[status] || {
        bgColor: '#e2e3e5',
        textColor: '#383d41',
        icon: '?',
        label: text || status
    };

    const displayText = text || config.label;
    const sizeClasses = {
        small: 'px-2 py-0.5 text-xs',
        medium: 'px-3 py-1 text-sm',
        large: 'px-4 py-2 text-base'
    };

    return (
        <span
            className={`inline-flex items-center rounded-full font-medium ${sizeClasses[size]}`}
            style={{
                backgroundColor: config.bgColor,
                color: config.textColor,
                border: `1px solid ${config.textColor}20`
            }}
        >
            {showIcon && (
                <span className="mr-1.5" style={{ opacity: 0.8 }}>
                    {config.icon}
                </span>
            )}
            {displayText}
        </span>
    );
};

export default StatusBadge;