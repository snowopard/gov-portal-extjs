// src/components/Security/SecurityPanel.jsx
import React from 'react';
import { Panel, Container } from '@extjs/reactor';
import AuthLogGrid from './AuthLogGrid';
import ZeroTrustPanel from './ZeroTrustPanel';
import DeviceMonitor from './DeviceMonitor';
import { securityStore } from '../../stores/securityStore';

const SecurityPanel = ({ title, iconCls }) => {
    return (
        <Panel 
            title={title}
            iconCls={iconCls}
            layout="vbox"
            cls="security-panel"
            padding="20"
            scrollable="y"
        >
            {/* Security Overview */}
            <Container layout="hbox" margin="0 0 20 0" cls="security-overview">
                <div className="security-metric">
                    <div className="metric-value">0</div>
                    <div className="metric-label">Critical Alerts</div>
                </div>
                <div className="security-metric">
                    <div className="metric-value">23</div>
                    <div className="metric-label">Failed Logins (24h)</div>
                </div>
                <div className="security-metric">
                    <div className="metric-value">98.5%</div>
                    <div className="metric-label">Compliance Score</div>
                </div>
                <div className="security-metric">
                    <div className="metric-value">15</div>
                    <div className="metric-label">Active Sessions</div>
                </div>
            </Container>

            {/* Main Content */}
            <Container layout="hbox" flex={1} cls="security-content">
                {/* Left Column */}
                <Container layout="vbox" flex={2} margin="0 20 0 0">
                    <AuthLogGrid 
                        title="Authentication Log (Last 24 Hours)"
                        store={{ data: securityStore.data }}
                        flex={1}
                        margin="0 0 20 0"
                    />
                    
                    <DeviceMonitor 
                        title="Device Monitoring"
                        height={300}
                    />
                </Container>

                {/* Right Column */}
                <Container layout="vbox" flex={1}>
                    <ZeroTrustPanel 
                        title="Zero Trust Status"
                        height={400}
                        margin="0 0 20 0"
                    />
                    
                    <Panel 
                        title="Security Alerts"
                        cls="alerts-panel"
                        layout="fit"
                        flex={1}
                        bodyPadding="15"
                    >
                        <div className="alerts-list">
                            <div className="alert-item critical">
                                <div className="alert-icon">⚠️</div>
                                <div className="alert-content">
                                    <div className="alert-title">Multiple failed login attempts</div>
                                    <div className="alert-time">2 hours ago</div>
                                </div>
                            </div>
                            <div className="alert-item warning">
                                <div className="alert-icon">🔍</div>
                                <div className="alert-content">
                                    <div className="alert-title">Unusual data access pattern detected</div>
                                    <div className="alert-time">5 hours ago</div>
                                </div>
                            </div>
                            <div className="alert-item info">
                                <div className="alert-icon">🔄</div>
                                <div className="alert-content">
                                    <div className="alert-title">Security policy updated</div>
                                    <div className="alert-time">1 day ago</div>
                                </div>
                            </div>
                        </div>
                    </Panel>
                </Container>
            </Container>
        </Panel>
    );
};

export default SecurityPanel;