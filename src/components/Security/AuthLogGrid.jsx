// src/components/Security/AuthLogGrid.jsx
import React from 'react';
import { Grid, Container } from '@extjs/reactor';

const AuthLogGrid = ({ title, store, ...props }) => {
    const columns = [
        {
            text: 'Timestamp',
            dataIndex: 'timestamp',
            width: 150,
            renderer: (value) => new Date(value).toLocaleString()
        },
        {
            text: 'User',
            dataIndex: 'user',
            width: 120
        },
        {
            text: 'Device',
            dataIndex: 'device',
            width: 150,
            renderer: (value) => `
                <div class="device-info">
                    <div class="device-type">${value.type}</div>
                    <div class="device-id">${value.id}</div>
                </div>
            `
        },
        {
            text: 'Location',
            dataIndex: 'location',
            width: 180,
            renderer: (value) => `
                <div class="location-info">
                    <div class="location-ip">${value.ip}</div>
                    <div class="location-geo">${value.geo}</div>
                </div>
            `
        },
        {
            text: 'Authentication',
            dataIndex: 'authentication',
            width: 150,
            renderer: (value) => `
                <div class="auth-info">
                    <div class="auth-method">${value.method}</div>
                    <div class="auth-status ${value.success ? 'success' : 'failed'}">
                        ${value.success ? '✓ Success' : '✗ Failed'}
                    </div>
                </div>
            `
        },
        {
            text: 'Risk Score',
            dataIndex: 'authentication',
            width: 100,
            renderer: (value) => {
                const score = value.riskScore.match(/\d+/)[0];
                let cls = 'low-risk';
                if (score > 40) cls = 'medium-risk';
                if (score > 70) cls = 'high-risk';
                return `<span class="risk-score ${cls}">${score}</span>`;
            }
        },
        {
            text: 'Session',
            dataIndex: 'session',
            flex: 1,
            renderer: (value) => value.actions?.join(', ') || 'N/A'
        }
    ];

    return (
        <Container layout="vbox" {...props}>
            <div className="security-header">
                <h3>{title}</h3>
                <div className="security-stats">
                    <span className="stat-item">
                        <span className="stat-label">Total Events:</span>
                        <span className="stat-value">1,847</span>
                    </span>
                    <span className="stat-item">
                        <span className="stat-label">Failed Attempts:</span>
                        <span className="stat-value">23</span>
                    </span>
                    <span className="stat-item">
                        <span className="stat-label">High Risk:</span>
                        <span className="stat-value">5</span>
                    </span>
                </div>
            </div>
            
            <Grid
                store={store}
                columns={columns}
                cls="auth-log-grid"
                flex={1}
                margin="15 0 0 0"
            />
        </Container>
    );
};

export default AuthLogGrid;