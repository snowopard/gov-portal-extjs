// src/components/Dashboard/DashboardPanel.jsx
import React, { useState, useEffect } from 'react';
import { Panel, Container } from '@extjs/reactor';
import MetricsCard from './MetricsCard';
import ActivityGrid from './ActivityGrid';
import SecurityStatus from './SecurityStatus';
import SystemHealth from './SystemHealth';
import { dashboardStore } from '../../stores/dashboardStore';

const DashboardPanel = ({ title, iconCls, layout, padding }) => {
    const [metrics, setMetrics] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Simulate API call
        const fetchMetrics = async () => {
            setLoading(true);
            try {
                // In a real app, this would be an API call
                await new Promise(resolve => setTimeout(resolve, 500));
                
                const mockMetrics = [
                    {
                        id: 1,
                        title: 'Total Citizens Served',
                        value: '2,450,873',
                        icon: 'users',
                        trend: '+2.4%',
                        color: '#003366',
                        description: 'Active citizen records'
                    },
                    {
                        id: 2,
                        title: 'Active Tenants',
                        value: '18',
                        icon: 'building',
                        trend: 'Stable',
                        color: '#004080',
                        description: 'Government departments'
                    },
                    {
                        id: 3,
                        title: 'System Uptime',
                        value: '99.95%',
                        icon: 'server',
                        trend: '30d Avg',
                        color: '#2e8540',
                        description: 'Last 30 days'
                    },
                    {
                        id: 4,
                        title: 'Pending Requests',
                        value: '47',
                        icon: 'clipboard-list',
                        trend: '▲ 12',
                        color: '#fdb81e',
                        description: 'Require approval'
                    }
                ];
                
                setMetrics(mockMetrics);
            } catch (error) {
                console.error('Failed to fetch metrics:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchMetrics();
        
        // Auto-refresh every 30 seconds
        const interval = setInterval(fetchMetrics, 30000);
        return () => clearInterval(interval);
    }, []);

    const handleRefresh = () => {
        // Refresh dashboard data
        window.location.reload();
    };

    return (
        <Panel 
            title={title}
            iconCls={iconCls}
            layout="vbox"
            scrollable="y"
            cls="dashboard-panel"
            padding={padding}
            tools={[{
                type: 'refresh',
                handler: handleRefresh,
                tooltip: 'Refresh Dashboard'
            }]}
        >
            {/* Metrics Row */}
            <Container layout="hbox" margin="0 0 20 0" cls="metrics-row">
                {loading ? (
                    // Skeleton loading
                    Array(4).fill(0).map((_, index) => (
                        <div key={index} className="metrics-card skeleton" style={{ flex: 1, margin: '0 15 0 0' }}>
                            <div className="skeleton-line"></div>
                            <div className="skeleton-line"></div>
                        </div>
                    ))
                ) : (
                    metrics.map(metric => (
                        <MetricsCard
                            key={metric.id}
                            title={metric.title}
                            value={metric.value}
                            icon={metric.icon}
                            trend={metric.trend}
                            color={metric.color}
                            description={metric.description}
                            flex={1}
                            margin="0 15 0 0"
                            height={120}
                        />
                    ))
                )}
            </Container>

            {/* Second Row: Activity & Security */}
            <Container layout="hbox" flex={1} cls="dashboard-middle-row">
                <ActivityGrid 
                    title="Recent Activities"
                    store={dashboardStore.getStore()}
                    flex={2}
                    margin="0 20 0 0"
                    height={350}
                    loading={loading}
                />
                
                <Container layout="vbox" flex={1} cls="right-panel">
                    <SecurityStatus 
                        title="Security Overview"
                        height={170}
                        margin="0 0 15 0"
                        loading={loading}
                    />
                    
                    <SystemHealth 
                        title="System Health"
                        height={170}
                        loading={loading}
                    />
                </Container>
            </Container>

            {/* Third Row: Quick Actions */}
            <Container layout="hbox" margin="15 0 0 0" cls="quick-actions">
                <div className="quick-action" onClick={() => console.log('Create Request')}>
                    <div className="action-icon">
                        <i className="fas fa-plus-circle"></i>
                    </div>
                    <div className="action-label">New Request</div>
                </div>
                <div className="quick-action" onClick={() => console.log('View Reports')}>
                    <div className="action-icon">
                        <i className="fas fa-chart-bar"></i>
                    </div>
                    <div className="action-label">View Reports</div>
                </div>
                <div className="quick-action" onClick={() => console.log('System Settings')}>
                    <div className="action-icon">
                        <i className="fas fa-cogs"></i>
                    </div>
                    <div className="action-label">Settings</div>
                </div>
                <div className="quick-action" onClick={() => console.log('Help & Support')}>
                    <div className="action-icon">
                        <i className="fas fa-question-circle"></i>
                    </div>
                    <div className="action-label">Help</div>
                </div>
            </Container>
        </Panel>
    );
};

export default DashboardPanel;