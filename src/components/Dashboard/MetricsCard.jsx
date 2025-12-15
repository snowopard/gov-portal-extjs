// src/components/Dashboard/MetricsCard.jsx
import React from 'react';
import { Panel } from '@extjs/reactor';

const MetricsCard = ({ title, value, icon, trend, color, description, ...props }) => {
    const isPositive = trend && (trend.includes('+') || trend === 'Stable');
    
    return (
        <Panel 
            {...props}
            cls="metrics-card"
            layout="vbox"
            bodyPadding="20"
        >
            <div className="metric-header">
                <div className="metric-icon" style={{ backgroundColor: color }}>
                    <i className={`fas fa-${icon}`}></i>
                </div>
                <div className="metric-title">{title}</div>
            </div>
            
            <div className="metric-value">{value}</div>
            
            <div className="metric-footer">
                {trend && (
                    <div className={`metric-trend ${isPositive ? 'positive' : 'negative'}`}>
                        {trend}
                    </div>
                )}
                {description && (
                    <div className="metric-description">{description}</div>
                )}
            </div>
        </Panel>
    );
};

export default MetricsCard;