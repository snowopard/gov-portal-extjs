// src/components/Dashboard/SecurityStatus.jsx
import React from 'react';
import { Panel, Container } from '@extjs/reactor';

const SecurityStatus = ({ title, ...props }) => {
    const securityMetrics = [
        { label: 'Critical Alerts', value: 0, color: '#cd2026' },
        { label: 'Failed Logins', value: 3, color: '#fdb81e' },
        { label: 'Unusual Activities', value: 12, color: '#004080' },
        { label: 'Security Score', value: 98, color: '#2e8540', unit: '/100' }
    ];

    return (
        <Panel 
            title={title}
            cls="security-status-panel"
            layout="vbox"
            bodyPadding="15"
            {...props}
        >
            <Container layout="hbox" flexWrap="wrap" margin="-5">
                {securityMetrics.map((metric, index) => (
                    <div key={index} className="security-metric">
                        <div className="metric-label">{metric.label}</div>
                        <div 
                            className="metric-value" 
                            style={{ color: metric.color }}
                        >
                            {metric.value}
                            {metric.unit && <span className="metric-unit">{metric.unit}</span>}
                        </div>
                        {index === 3 && (
                            <div className="security-score-bar">
                                <div 
                                    className="score-fill" 
                                    style={{ 
                                        width: `${metric.value}%`,
                                        backgroundColor: metric.color
                                    }}
                                ></div>
                            </div>
                        )}
                    </div>
                ))}
            </Container>
            
            <div className="security-summary">
                <div className="summary-item">
                    <i className="fas fa-shield-alt text-success"></i>
                    <span>All systems secure</span>
                </div>
                <div className="summary-item">
                    <i className="fas fa-clock text-warning"></i>
                    <span>Last audit: 2 hours ago</span>
                </div>
            </div>
        </Panel>
    );
};

export default SecurityStatus;