// src/components/Policy/ComplianceDashboard.jsx
import React from 'react';
import { Panel, Container } from '@extjs/reactor';

const ComplianceDashboard = ({ title, ...props }) => {
    const complianceMetrics = [
        { regulation: 'HIPAA', status: 'compliant', score: 98, lastAudit: '2024-01-10' },
        { regulation: 'GDPR', status: 'compliant', score: 96, lastAudit: '2024-01-05' },
        { regulation: 'SOC 2', status: 'compliant', score: 95, lastAudit: '2023-12-20' },
        { regulation: 'ISO 27001', status: 'in-progress', score: 88, lastAudit: '2024-01-15' },
        { regulation: 'FedRAMP', status: 'planned', score: 0, lastAudit: 'N/A' }
    ];

    const getStatusIcon = (status) => {
        switch(status) {
            case 'compliant': return { icon: '✓', cls: 'compliant' };
            case 'in-progress': return { icon: '⏳', cls: 'in-progress' };
            case 'planned': return { icon: '📅', cls: 'planned' };
            default: return { icon: '?', cls: '' };
        }
    };

    return (
        <Panel 
            title={title}
            cls="compliance-dashboard"
            layout="vbox"
            bodyPadding="20"
            {...props}
        >
            <div className="compliance-overview">
                <h3>Regulatory Compliance Status</h3>
                <div className="overall-compliance">
                    <div className="compliance-score">94.2%</div>
                    <div className="compliance-label">Overall Compliance</div>
                </div>
            </div>

            <div className="compliance-metrics">
                {complianceMetrics.map((metric, index) => {
                    const statusInfo = getStatusIcon(metric.status);
                    
                    return (
                        <div key={index} className="compliance-metric">
                            <div className="metric-header">
                                <span className={`status-indicator ${statusInfo.cls}`}>
                                    {statusInfo.icon}
                                </span>
                                <span className="regulation-name">{metric.regulation}</span>
                            </div>
                            <div className="metric-details">
                                <div className="detail-item">
                                    <span className="detail-label">Status:</span>
                                    <span className={`detail-value ${metric.status}`}>
                                        {metric.status.toUpperCase()}
                                    </span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">Score:</span>
                                    <span className="detail-value">{metric.score}%</span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">Last Audit:</span>
                                    <span className="detail-value">{metric.lastAudit}</span>
                                </div>
                            </div>
                            {metric.score > 0 && (
                                <div className="compliance-bar">
                                    <div 
                                        className="compliance-fill" 
                                        style={{ width: `${metric.score}%` }}
                                    ></div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            <div className="compliance-actions">
                <div className="action-section">
                    <h4>Upcoming Audits</h4>
                    <div className="audit-item">
                        <div className="audit-name">HIPAA Annual Review</div>
                        <div className="audit-date">Due: 2024-03-15</div>
                    </div>
                    <div className="audit-item">
                        <div className="audit-name">GDPR Compliance Check</div>
                        <div className="audit-date">Due: 2024-02-28</div>
                    </div>
                </div>

                <div className="action-section">
                    <h4>Quick Actions</h4>
                    <Container layout="hbox" margin="10 0 0 0">
                        <Button 
                            text="Generate Report"
                            iconCls="x-fa fa-file-pdf"
                            ui="gov-primary"
                            margin="0 10 0 0"
                        />
                        <Button 
                            text="Schedule Audit"
                            iconCls="x-fa fa-calendar-alt"
                            ui="gov-secondary"
                        />
                    </Container>
                </div>
            </div>
        </Panel>
    );
};

export default ComplianceDashboard;