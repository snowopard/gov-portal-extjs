// src/components/Policy/RetentionManager.jsx
import React, { useState } from 'react';
import { Panel, Container, Grid, Button } from '@extjs/reactor';

const RetentionManager = ({ title, iconCls }) => {
    const [selectedPolicy, setSelectedPolicy] = useState(null);

    const policies = [
        {
            id: 'POL-HEALTH-001',
            name: 'Healthcare Records Retention',
            category: 'Medical History & Diagnoses',
            retentionPeriod: '25 years',
            status: 'active',
            lastExecuted: '2024-01-01',
            nextExecution: '2024-02-01',
            affectedRecords: '2,120,450'
        },
        {
            id: 'POL-FIN-002',
            name: 'Financial Records Retention',
            category: 'Tax & Income Data',
            retentionPeriod: '7 years',
            status: 'active',
            lastExecuted: '2023-12-15',
            nextExecution: '2024-01-15',
            affectedRecords: '1,850,230'
        },
        {
            id: 'POL-IDENT-003',
            name: 'Identity Documents',
            category: 'Personal Identification',
            retentionPeriod: 'Permanent',
            status: 'active',
            lastExecuted: 'Never',
            nextExecution: 'N/A',
            affectedRecords: '450,873'
        },
        {
            id: 'POL-LOGS-004',
            name: 'Audit Logs Retention',
            category: 'System Audit Trails',
            retentionPeriod: '10 years',
            status: 'draft',
            lastExecuted: 'N/A',
            nextExecution: 'N/A',
            affectedRecords: '45,230,120'
        }
    ];

    const columns = [
        {
            text: 'Policy ID',
            dataIndex: 'id',
            width: 120,
            renderer: (value) => `<strong>${value}</strong>`
        },
        {
            text: 'Policy Name',
            dataIndex: 'name',
            flex: 1
        },
        {
            text: 'Category',
            dataIndex: 'category',
            width: 180
        },
        {
            text: 'Retention Period',
            dataIndex: 'retentionPeriod',
            width: 120,
            renderer: (value) => `<span class="retention-period">${value}</span>`
        },
        {
            text: 'Status',
            dataIndex: 'status',
            width: 100,
            renderer: (value) => {
                const cls = value === 'active' ? 'status-active' : 'status-draft';
                return `<span class="status-badge ${cls}">${value.toUpperCase()}</span>`;
            }
        },
        {
            text: 'Affected Records',
            dataIndex: 'affectedRecords',
            width: 150,
            renderer: (value) => value.toLocaleString()
        },
        {
            text: 'Actions',
            width: 150,
            align: 'center',
            renderer: (value, record) => `
                <button class="gov-btn small" onclick="window.editPolicy('${record.id}')">
                    Edit
                </button>
            `
        }
    ];

    return (
        <Panel 
            title={title}
            iconCls={iconCls}
            layout="vbox"
            cls="policy-panel"
            padding="20"
        >
            {/* Action Bar */}
            <Container layout="hbox" margin="0 0 20 0" cls="policy-actions">
                <Button 
                    text="New Policy"
                    iconCls="x-fa fa-plus-circle"
                    ui="gov-primary"
                    margin="0 15 0 0"
                />
                <Button 
                    text="Run All Policies"
                    iconCls="x-fa fa-play"
                    ui="gov-success"
                    margin="0 15 0 0"
                />
                <Button 
                    text="Export Policies"
                    iconCls="x-fa fa-file-export"
                    ui="gov-secondary"
                />
                <Container flex={1} />
                <Button 
                    text="View Compliance Report"
                    iconCls="x-fa fa-chart-bar"
                />
            </Container>

            {/* Policies Grid */}
            <Grid
                title="Data Retention Policies"
                store={{ data: policies }}
                columns={columns}
                flex={1}
                margin="0 0 20 0"
                cls="policies-grid"
                listeners={{
                    itemClick: (grid, record) => {
                        setSelectedPolicy(record.data);
                    }
                }}
            />

            {/* Policy Details */}
            {selectedPolicy && (
                <Panel 
                    title={`Policy Details: ${selectedPolicy.name}`}
                    cls="policy-details"
                    layout="vbox"
                    padding="15"
                >
                    <Container layout="hbox" margin="0 0 15 0">
                        <div className="policy-field">
                            <label>Policy ID:</label>
                            <div className="field-value">{selectedPolicy.id}</div>
                        </div>
                        <div className="policy-field">
                            <label>Status:</label>
                            <div className="field-value">
                                <span className={`status-badge ${selectedPolicy.status === 'active' ? 'status-active' : 'status-draft'}`}>
                                    {selectedPolicy.status.toUpperCase()}
                                </span>
                            </div>
                        </div>
                        <div className="policy-field">
                            <label>Retention Period:</label>
                            <div className="field-value">{selectedPolicy.retentionPeriod}</div>
                        </div>
                    </Container>

                    <Container layout="hbox" margin="0 0 15 0">
                        <div className="policy-field">
                            <label>Last Executed:</label>
                            <div className="field-value">{selectedPolicy.lastExecuted}</div>
                        </div>
                        <div className="policy-field">
                            <label>Next Execution:</label>
                            <div className="field-value">{selectedPolicy.nextExecution}</div>
                        </div>
                        <div className="policy-field">
                            <label>Affected Records:</label>
                            <div className="field-value">{selectedPolicy.affectedRecords.toLocaleString()}</div>
                        </div>
                    </Container>

                    <Container layout="hbox" margin="15 0 0 0">
                        <Button 
                            text="Edit Policy"
                            iconCls="x-fa fa-edit"
                            ui="gov-primary"
                            margin="0 10 0 0"
                        />
                        <Button 
                            text="Run Now"
                            iconCls="x-fa fa-play"
                            ui="gov-success"
                            margin="0 10 0 0"
                        />
                        <Button 
                            text="View Audit Log"
                            iconCls="x-fa fa-history"
                            ui="gov-secondary"
                        />
                    </Container>
                </Panel>
            )}
        </Panel>
    );
};

export default RetentionManager;