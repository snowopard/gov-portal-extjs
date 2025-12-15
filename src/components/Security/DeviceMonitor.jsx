// src/components/Security/DeviceMonitor.jsx
import React from 'react';
import { Panel } from '@extjs/reactor';

const DeviceMonitor = ({ title, ...props }) => {
    const devices = [
        { 
            id: 'GOV-LT-7890',
            type: 'Managed Laptop',
            user: 'admin_auditor',
            status: 'healthy',
            lastSeen: '2 minutes ago',
            location: 'Government Campus',
            risk: 'low'
        },
        { 
            id: 'GOV-MB-4567',
            type: 'Managed Mobile',
            user: 'field_agent_3',
            status: 'healthy',
            lastSeen: '15 minutes ago',
            location: 'District Office',
            risk: 'low'
        },
        { 
            id: 'UNMANAGED-MAC-123',
            type: 'Personal Device',
            user: 'external_analyst_5',
            status: 'warning',
            lastSeen: '1 hour ago',
            location: 'Remote (Home)',
            risk: 'medium'
        },
        { 
            id: 'SUSPECT-8901',
            type: 'Unknown',
            user: 'blocked',
            status: 'blocked',
            lastSeen: '5 hours ago',
            location: 'Unknown',
            risk: 'high'
        }
    ];

    const getStatusIcon = (status) => {
        switch(status) {
            case 'healthy': return { icon: '✓', cls: 'healthy' };
            case 'warning': return { icon: '⚠', cls: 'warning' };
            case 'blocked': return { icon: '✗', cls: 'blocked' };
            default: return { icon: '?', cls: '' };
        }
    };

    const getRiskBadge = (risk) => {
        return `<span class="risk-badge ${risk}">${risk.toUpperCase()}</span>`;
    };

    return (
        <Panel 
            title={title}
            cls="device-monitor-panel"
            layout="fit"
            bodyPadding="15"
            {...props}
        >
            <div className="device-list">
                {devices.map((device, index) => {
                    const statusInfo = getStatusIcon(device.status);
                    
                    return (
                        <div key={index} className={`device-item ${device.risk}`}>
                            <div className="device-header">
                                <span className={`device-status ${statusInfo.cls}`}>
                                    {statusInfo.icon}
                                </span>
                                <span className="device-id">{device.id}</span>
                                <span className="device-type">{device.type}</span>
                            </div>
                            <div className="device-details">
                                <div className="detail-item">
                                    <span className="detail-label">User:</span>
                                    <span className="detail-value">{device.user}</span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">Location:</span>
                                    <span className="detail-value">{device.location}</span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">Last Seen:</span>
                                    <span className="detail-value">{device.lastSeen}</span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">Risk Level:</span>
                                    <span 
                                        className="detail-value" 
                                        dangerouslySetInnerHTML={{ 
                                            __html: getRiskBadge(device.risk) 
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="device-summary">
                <div className="summary-item">
                    <span className="summary-label">Managed Devices:</span>
                    <span className="summary-value">42</span>
                </div>
                <div className="summary-item">
                    <span className="summary-label">Unmanaged Devices:</span>
                    <span className="summary-value">8</span>
                </div>
                <div className="summary-item">
                    <span className="summary-label">Blocked Devices:</span>
                    <span className="summary-value">3</span>
                </div>
            </div>
        </Panel>
    );
};

export default DeviceMonitor;