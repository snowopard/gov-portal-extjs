// src/components/Security/ZeroTrustPanel.jsx
import React from 'react';
import { Panel, Container } from '@extjs/reactor';

const ZeroTrustPanel = ({ title, ...props }) => {
    const zeroTrustMetrics = [
        { principle: 'Verify Explicitly', status: 'enforced', score: 98 },
        { principle: 'Least Privilege', status: 'enforced', score: 96 },
        { principle: 'Assume Breach', status: 'monitoring', score: 92 },
        { principle: 'Device Health', status: 'enforced', score: 95 },
        { principle: 'Micro-segmentation', status: 'partial', score: 85 },
        { principle: 'Continuous Auth', status: 'enforced', score: 97 }
    ];

    const getStatusIcon = (status) => {
        switch(status) {
            case 'enforced': return { icon: '✓', cls: 'enforced' };
            case 'monitoring': return { icon: '🔍', cls: 'monitoring' };
            case 'partial': return { icon: '⚠', cls: 'partial' };
            default: return { icon: '?', cls: '' };
        }
    };

    return (
        <Panel 
            title={title}
            cls="zero-trust-panel"
            layout="vbox"
            bodyPadding="20"
            {...props}
        >
            <div className="zero-trust-overview">
                <h4>Zero Trust Architecture Status</h4>
                <div className="overall-score">
                    <div className="score-value">94.5</div>
                    <div className="score-label">Overall Score</div>
                </div>
            </div>

            <div className="zero-trust-principles">
                {zeroTrustMetrics.map((metric, index) => {
                    const statusInfo = getStatusIcon(metric.status);
                    
                    return (
                        <div key={index} className="principle-item">
                            <div className="principle-header">
                                <span className={`status-indicator ${statusInfo.cls}`}>
                                    {statusInfo.icon}
                                </span>
                                <span className="principle-name">{metric.principle}</span>
                            </div>
                            <div className="principle-details">
                                <div className="principle-status">
                                    <span className="status-label">Status:</span>
                                    <span className="status-value">{metric.status}</span>
                                </div>
                                <div className="principle-score">
                                    <div className="score-bar">
                                        <div 
                                            className="score-fill" 
                                            style={{ width: `${metric.score}%` }}
                                        ></div>
                                    </div>
                                    <span className="score-value">{metric.score}%</span>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="zero-trust-actions">
                <div className="action-item">
                    <i className="fas fa-shield-alt"></i>
                    <span>Last Security Scan: 2 hours ago</span>
                </div>
                <div className="action-item">
                    <i className="fas fa-sync-alt"></i>
                    <span>Policy Updates: Automatic</span>
                </div>
            </div>
        </Panel>
    );
};

export default ZeroTrustPanel;