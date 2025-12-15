// src/components/Common/GovButton.jsx
import React from 'react';

const GovButton = ({ 
    variant = 'primary',
    size = 'medium',
    disabled = false,
    loading = false,
    icon,
    iconPosition = 'left',
    children,
    className = '',
    ...props 
}) => {
    const baseClasses = 'gov-button inline-flex items-center justify-center font-medium rounded focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors';
    
    const variantClasses = {
        primary: 'bg-gov-primary text-white hover:bg-gov-primary-dark focus:ring-gov-primary',
        secondary: 'bg-gov-secondary text-white hover:bg-gov-secondary-dark focus:ring-gov-secondary',
        success: 'bg-gov-success text-white hover:bg-gov-success-dark focus:ring-gov-success',
        warning: 'bg-gov-warning text-white hover:bg-gov-warning-dark focus:ring-gov-warning',
        danger: 'bg-gov-danger text-white hover:bg-gov-danger-dark focus:ring-gov-danger',
        outline: 'border-2 border-gov-primary text-gov-primary hover:bg-gov-primary hover:text-white focus:ring-gov-primary',
        ghost: 'text-gov-primary hover:bg-gov-primary/10 focus:ring-gov-primary'
    };
    
    const sizeClasses = {
        small: 'px-3 py-1.5 text-sm',
        medium: 'px-4 py-2 text-base',
        large: 'px-6 py-3 text-lg'
    };
    
    const disabledClasses = disabled || loading ? 'opacity-50 cursor-not-allowed' : '';
    
    const loadingSpinner = loading && (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
    );
    
    const iconElement = icon && (
        <span className={iconPosition === 'left' ? 'mr-2' : 'ml-2'}>
            {typeof icon === 'string' ? (
                <i className={`fa fa-${icon}`} />
            ) : (
                icon
            )}
        </span>
    );

    return (
        <button
            className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${disabledClasses} ${className}`}
            disabled={disabled || loading}
            {...props}
        >
            {loadingSpinner}
            {iconPosition === 'left' && iconElement}
            {children}
            {iconPosition === 'right' && iconElement}
        </button>
    );
};

export default GovButton;