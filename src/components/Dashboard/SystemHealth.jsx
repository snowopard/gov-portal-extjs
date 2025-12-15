// src/components/Dashboard/SystemHealth.jsx
import React from 'react';
import { Panel } from '@extjs/reactor';

const SystemHealth = ({ title, ...props }) => {
    const systemMetrics = [
        { service: 'Database Cluster', status: 'healthy', uptime: '99.99%', latency: '12ms' },
        { service: 'API Gateway', status: 'healthy', uptime: '99.95%', latency: '45ms' },
        { service: 'Cache Layer', status: 'warning', uptime: '99.80%', latency: '8ms' },
        { service: 'File Storage', status: 'healthy', uptime: '99.97%', latency: '65ms' }
    ];

    const getStatusIcon = (status) => {
        switch(status) {
            case 'healthy': return '✓';
            case 'warning': return '⚠';
            case 'critical': return '✗';
            default: return '?';
        }
    };

    const getStatusClass = (status) => {
        return `health-status ${status}`;
    };

    return (
        <Panel 
            title={title}
            cls="system-health-panel"
            layout="fit"
            bodyPadding="15"
            {...props}
        >
            <div className="health-metrics">
                {systemMetrics.map((metric, index) => (
                    <div key={index} className="health-metric">
                        <div className="metric-service">
                            <span className={getStatusClass(metric.status)}>
                                {getStatusIcon(metric.status)}
                            </span>
                            {metric.service}
                        </div>
                        <div className="metric-details">
                            <div className="detail-item">
                                <span className="detail-label">Uptime:</span>
                                <span className="detail-value">{metric.uptime}</span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">Latency:</span>
                                <span className="detail-value">{metric.latency}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            
            <div className="health-footer">
                <div className="footer-item">
                    <span className="footer-label">Overall Health:</span>
                    <span className="footer-value healthy">Excellent</span>
                </div>
                <div className="footer-item">
                    <span className="footer-label">Last Incident:</span>
                    <span className="footer-value">7 days ago</span>
                </div>
            </div>
        </Panel>
    );
};

export default SystemHealth;