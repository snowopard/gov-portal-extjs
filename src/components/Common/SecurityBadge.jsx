// src/components/Common/SecurityBadge.jsx
import React from 'react';

const SecurityBadge = ({ level, text, size = 'medium', showIcon = true }) => {
    const securityConfig = {
        public: {
            bgColor: '#e9ecef',
            textColor: '#495057',
            icon: '👤',
            label: 'PUBLIC'
        },
        internal: {
            bgColor: '#c5f6fa',
            textColor: '#0b7285',
            icon: '🏢',
            label: 'INTERNAL'
        },
        confidential: {
            bgColor: '#d3f9d8',
            textColor: '#2b8a3e',
            icon: '🔒',
            label: 'CONFIDENTIAL'
        },
        secret: {
            bgColor: '#fff3bf',
            textColor: '#e67700',
            icon: '🛡️',
            label: 'SECRET'
        },
        'top-secret': {
            bgColor: '#ffc9c9',
            textColor: '#c92a2a',
            icon: '🚫',
            label: 'TOP SECRET'
        }
    };

    const config = securityConfig[level] || securityConfig.public;
    const displayText = text || config.label;

    const sizeClasses = {
        small: 'px-2 py-0.5 text-xs',
        medium: 'px-3 py-1 text-sm',
        large: 'px-4 py-2 text-base'
    };

    const badgeClasses = `security-badge ${level} ${sizeClasses[size]}`;

    return (
        <div className={badgeClasses}>
            {showIcon && (
                <span className="badge-icon mr-1.5">
                    {config.icon}
                </span>
            )}
            <span className="badge-text font-semibold tracking-wider">
                {displayText}
            </span>
        </div>
    );
};

export default SecurityBadge;