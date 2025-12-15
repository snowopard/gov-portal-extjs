// src/components/Workflow/ApprovalFlow.jsx
import React from 'react';
import { Container } from '@extjs/reactor';

const ApprovalFlow = ({ request, height }) => {
    const defaultFlow = [
        { stage: 'Request Initiated', status: 'completed', timestamp: '2024-01-14 09:00' },
        { stage: 'Manager Review', status: 'completed', approver: 'Dr. Raj Patel', timestamp: '2024-01-14 10:30' },
        { stage: 'Data Officer', status: 'in-progress', dueBy: '2024-01-17' },
        { stage: 'Security Clearance', status: 'pending', dueBy: '2024-01-18' },
        { stage: 'Final Audit', status: 'pending' }
    ];

    const flow = request?.approvalFlow || defaultFlow;

    const getStatusIcon = (status) => {
        switch(status) {
            case 'completed': return { icon: '✓', cls: 'completed' };
            case 'in-progress': return { icon: '⏳', cls: 'in-progress' };
            case 'pending': return { icon: '○', cls: 'pending' };
            default: return { icon: '?', cls: '' };
        }
    };

    return (
        <Container 
            layout="vbox"
            cls="approval-flow"
            style={{ height }}
            padding="20"
            scrollable="y"
        >
            <div className="flow-header">
                <h3>Approval Workflow</h3>
                {request && (
                    <div className="flow-subtitle">Request: {request.id}</div>
                )}
            </div>

            <div className="flow-steps">
                {flow.map((step, index) => {
                    const statusInfo = getStatusIcon(step.status);
                    const isLast = index === flow.length - 1;
                    
                    return (
                        <div key={index} className="flow-step-container">
                            <div className={`flow-step ${statusInfo.cls}`}>
                                <div className="step-icon">{statusInfo.icon}</div>
                                <div className="step-content">
                                    <div className="step-title">{step.stage}</div>
                                    <div className="step-details">
                                        {step.approver && (
                                            <div className="detail-item">
                                                <span className="detail-label">Approved by:</span>
                                                <span className="detail-value">{step.approver}</span>
                                            </div>
                                        )}
                                        {step.timestamp && (
                                            <div className="detail-item">
                                                <span className="detail-label">Time:</span>
                                                <span className="detail-value">{step.timestamp}</span>
                                            </div>
                                        )}
                                        {step.dueBy && (
                                            <div className="detail-item">
                                                <span className="detail-label">Due by:</span>
                                                <span className="detail-value due-date">{step.dueBy}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                            {!isLast && <div className="flow-connector"></div>}
                        </div>
                    );
                })}
            </div>

            <div className="flow-summary">
                <div className="summary-item">
                    <span className="summary-label">Current Stage:</span>
                    <span className="summary-value">Data Officer Review</span>
                </div>
                <div className="summary-item">
                    <span className="summary-label">Time in Queue:</span>
                    <span className="summary-value">2 days, 4 hours</span>
                </div>
                <div className="summary-item">
                    <span className="summary-label">SLA Status:</span>
                    <span className="summary-value on-track">On Track</span>
                </div>
            </div>
        </Container>
    );
};

export default ApprovalFlow;