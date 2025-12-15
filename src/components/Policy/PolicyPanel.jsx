// src/components/Policy/PolicyPanel.jsx
import React, { useState } from 'react';
import { Panel, Container, TabPanel } from '@extjs/reactor';
import RetentionManager from './RetentionManager';
import PolicyEditor from './PolicyEditor';
import ComplianceDashboard from './ComplianceDashboard';

const PolicyPanel = ({ title, iconCls }) => {
    const [activeTab, setActiveTab] = useState(0);
    const [showEditor, setShowEditor] = useState(false);
    const [editingPolicy, setEditingPolicy] = useState(null);

    const handleSavePolicy = (policyData) => {
        console.log('Saving policy:', policyData);
        setShowEditor(false);
        setEditingPolicy(null);
    };

    const handleEditPolicy = (policyId) => {
        // In a real app, fetch policy data
        setEditingPolicy({
            id: policyId,
            name: 'Sample Policy',
            category: 'Medical Records',
            retentionPeriod: '25 years',
            description: 'Sample policy description'
        });
        setShowEditor(true);
    };

    // Expose to window for inline onclick
    if (typeof window !== 'undefined') {
        window.editPolicy = handleEditPolicy;
    }

    return (
        <Panel 
            title={title}
            iconCls={iconCls}
            layout="vbox"
            cls="policy-panel"
        >
            <TabPanel 
                activeTab={activeTab}
                onTabChange={setActiveTab}
                flex={1}
                tabBar={{
                    docked: 'top',
                    layout: { pack: 'start' }
                }}
            >
                <RetentionManager 
                    title="Data Retention"
                    iconCls="x-fa fa-hourglass-half"
                    layout="fit"
                />
                <ComplianceDashboard 
                    title="Compliance"
                    iconCls="x-fa fa-clipboard-check"
                    layout="fit"
                />
                <Panel 
                    title="Audit Reports"
                    iconCls="x-fa fa-file-contract"
                    layout="fit"
                    padding="20"
                >
                    <div className="audit-reports">
                        <h3>Audit Reports</h3>
                        <div className="reports-list">
                            <div className="report-item">
                                <div className="report-icon">📊</div>
                                <div className="report-content">
                                    <div className="report-title">Monthly Compliance Report - January 2024</div>
                                    <div className="report-meta">Generated: 2024-01-31 • Size: 2.4 MB</div>
                                </div>
                                <button className="gov-btn small">Download</button>
                            </div>
                            <div className="report-item">
                                <div className="report-icon">🔒</div>
                                <div className="report-content">
                                    <div className="report-title">Security Audit Summary - Q4 2023</div>
                                    <div className="report-meta">Generated: 2023-12-31 • Size: 1.8 MB</div>
                                </div>
                                <button className="gov-btn small">Download</button>
                            </div>
                        </div>
                    </div>
                </Panel>
            </TabPanel>

            {showEditor && (
                <PolicyEditor 
                    policy={editingPolicy}
                    onSave={handleSavePolicy}
                    onClose={() => {
                        setShowEditor(false);
                        setEditingPolicy(null);
                    }}
                />
            )}
        </Panel>
    );
};

export default PolicyPanel;