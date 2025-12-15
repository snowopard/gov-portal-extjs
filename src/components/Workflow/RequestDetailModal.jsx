// src/components/Workflow/RequestDetailModal.jsx
import React, { useState } from 'react';
import { Window, Container, FormPanel, TextField, TextArea, Button } from '@extjs/reactor';

const RequestDetailModal = ({ request, onClose, onApprove, onReject }) => {
    const [rejectionReason, setRejectionReason] = useState('');

    if (!request) return null;

    const handleApprove = () => {
        onApprove(request.id);
    };

    const handleReject = () => {
        if (rejectionReason.trim()) {
            onReject(request.id, rejectionReason);
        }
    };

    return (
        <Window
            title={`Access Request Details - ${request.id}`}
            modal={true}
            closable={true}
            closeAction="hide"
            onClose={onClose}
            width={800}
            height={600}
            layout="fit"
            cls="request-detail-modal"
        >
            <Container layout="vbox" padding="20">
                <FormPanel title="Request Information" layout="vbox" flex={1}>
                    <Container layout="hbox" margin="0 0 20 0">
                        <TextField 
                            fieldLabel="Request ID"
                            value={request.id}
                            readOnly={true}
                            flex={1}
                            margin="0 10 0 0"
                        />
                        <TextField 
                            fieldLabel="Status"
                            value={request.status}
                            readOnly={true}
                            flex={1}
                        />
                    </Container>

                    <TextField 
                        fieldLabel="Requester"
                        value={`${request.requester.name} - ${request.requester.department}`}
                        readOnly={true}
                        margin="0 0 20 0"
                    />

                    <TextField 
                        fieldLabel="Purpose"
                        value={request.purpose}
                        readOnly={true}
                        margin="0 0 20 0"
                    />

                    <TextArea 
                        fieldLabel="Data Scope"
                        value={request.dataScope}
                        readOnly={true}
                        height={80}
                        margin="0 0 20 0"
                    />

                    <Container layout="hbox" margin="0 0 20 0">
                        <TextField 
                            fieldLabel="Records Requested"
                            value={request.recordsRequested?.toLocaleString()}
                            readOnly={true}
                            flex={1}
                            margin="0 10 0 0"
                        />
                        <TextField 
                            fieldLabel="Risk Level"
                            value={request.riskLevel}
                            readOnly={true}
                            flex={1}
                        />
                    </Container>

                    {request.status === 'pending' && (
                        <Container layout="vbox" margin="20 0 0 0" cls="action-section">
                            <h4>Approve or Reject Request</h4>
                            
                            <TextArea 
                                fieldLabel="Rejection Reason (if rejecting)"
                                value={rejectionReason}
                                onChange={(field, value) => setRejectionReason(value)}
                                height={60}
                                margin="0 0 15 0"
                            />

                            <Container layout="hbox" margin="15 0 0 0">
                                <Button 
                                    text="Approve Request"
                                    iconCls="x-fa fa-check"
                                    ui="gov-success"
                                    flex={1}
                                    margin="0 10 0 0"
                                    handler={handleApprove}
                                />
                                <Button 
                                    text="Reject Request"
                                    iconCls="x-fa fa-times"
                                    ui="gov-danger"
                                    flex={1}
                                    handler={handleReject}
                                    disabled={!rejectionReason.trim()}
                                />
                            </Container>
                        </Container>
                    )}
                </FormPanel>

                <Container layout="hbox" margin="20 0 0 0">
                    <Button 
                        text="View Full Audit Trail"
                        iconCls="x-fa fa-history"
                        ui="gov-secondary"
                        margin="0 10 0 0"
                    />
                    <Button 
                        text="Export Request Details"
                        iconCls="x-fa fa-download"
                        ui="gov-primary"
                    />
                </Container>
            </Container>
        </Window>
    );
};

export default RequestDetailModal;