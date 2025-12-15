// src/components/Workflow/WorkflowPanel.jsx
import React, { useState } from 'react';
import { Panel, Container, Grid, Button } from '@extjs/reactor';
import ApprovalFlow from './ApprovalFlow';
import RequestDetailModal from './RequestDetailModal';
import { workflowStore } from '../../stores/workflowStore';

const WorkflowPanel = ({ title, iconCls }) => {
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [showDetailModal, setShowDetailModal] = useState(false);

    const columns = [
        {
            text: 'Request ID',
            dataIndex: 'id',
            width: 120,
            renderer: (value) => `<strong class="request-id">${value}</strong>`
        },
        {
            text: 'Requester',
            dataIndex: 'requester',
            width: 150,
            renderer: (value, record) => `
                <div class="requester-info">
                    <div class="requester-name">${value.name}</div>
                    <div class="requester-dept">${value.department}</div>
                </div>
            `
        },
        {
            text: 'Purpose',
            dataIndex: 'purpose',
            flex: 1,
            renderer: (value) => `<span class="purpose-text">${value}</span>`
        },
        {
            text: 'Status',
            dataIndex: 'status',
            width: 120,
            renderer: (value) => {
                const statusConfig = {
                    pending: { cls: 'status-pending', icon: '⏳' },
                    'under-review': { cls: 'status-review', icon: '🔍' },
                    approved: { cls: 'status-approved', icon: '✓' },
                    rejected: { cls: 'status-rejected', icon: '✗' }
                };
                const config = statusConfig[value] || { cls: '', icon: '' };
                return `<span class="status-badge ${config.cls}">${config.icon} ${value.toUpperCase()}</span>`;
            }
        },
        {
            text: 'Actions',
            width: 150,
            align: 'center',
            renderer: (value, record) => `
                <button class="gov-btn small" onclick="window.viewRequest('${record.id}')">
                    View Details
                </button>
            `
        }
    ];

    const handleViewRequest = (requestId) => {
        const request = workflowStore.getById(requestId);
        setSelectedRequest(request);
        setShowDetailModal(true);
    };

    // Expose to window for inline onclick
    if (typeof window !== 'undefined') {
        window.viewRequest = handleViewRequest;
    }

    return (
        <Panel 
            title={title}
            iconCls={iconCls}
            layout="vbox"
            cls="workflow-panel"
            padding="20"
        >
            {/* Action Buttons */}
            <Container layout="hbox" margin="0 0 20 0" cls="workflow-actions">
                <Button 
                    text="New Access Request"
                    iconCls="x-fa fa-plus-circle"
                    ui="gov-primary"
                    margin="0 15 0 0"
                />
                <Button 
                    text="Bulk Approve"
                    iconCls="x-fa fa-check-double"
                    ui="gov-success"
                    margin="0 15 0 0"
                />
                <Button 
                    text="Export Queue"
                    iconCls="x-fa fa-file-export"
                    ui="gov-secondary"
                />
                <Container flex={1} />
                <Button 
                    text="Refresh"
                    iconCls="x-fa fa-sync-alt"
                    handler={() => workflowStore.reload()}
                />
            </Container>

            {/* Main Content */}
            <Container layout="hbox" flex={1} cls="workflow-content">
                {/* Grid */}
                <Grid
                    store={workflowStore}
                    columns={columns}
                    flex={2}
                    margin="0 20 0 0"
                    height="100%"
                    cls="requests-grid"
                    listeners={{
                        itemClick: (grid, record) => {
                            setSelectedRequest(record.data);
                            setShowDetailModal(true);
                        }
                    }}
                />

                {/* Approval Flow Visualization */}
                <Panel 
                    title="Approval Workflow"
                    flex={1}
                    cls="approval-flow-panel"
                    layout="fit"
                >
                    <ApprovalFlow 
                        request={selectedRequest}
                        height="100%"
                    />
                </Panel>
            </Container>

            {/* Request Detail Modal */}
            {showDetailModal && selectedRequest && (
                <RequestDetailModal
                    request={selectedRequest}
                    onClose={() => setShowDetailModal(false)}
                    onApprove={(id) => {
                        workflowStore.approveRequest(id);
                        setShowDetailModal(false);
                    }}
                    onReject={(id, reason) => {
                        workflowStore.rejectRequest(id, reason);
                        setShowDetailModal(false);
                    }}
                />
            )}
        </Panel>
    );
};

export default WorkflowPanel;