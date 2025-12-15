// src/components/Policy/PolicyEditor.jsx
import React, { useState } from 'react';
import { Window, FormPanel, TextField, ComboBox, DateField, TextArea, Button } from '@extjs/reactor';

const PolicyEditor = ({ policy, onSave, onClose }) => {
    const [formData, setFormData] = useState(policy || {
        name: '',
        category: '',
        retentionPeriod: '',
        description: '',
        status: 'draft'
    });

    const categories = [
        'Medical Records',
        'Financial Data',
        'Personal Identification',
        'Audit Logs',
        'System Logs',
        'Backup Data',
        'Temporary Files'
    ];

    const retentionOptions = [
        '30 days',
        '90 days',
        '1 year',
        '3 years',
        '5 years',
        '7 years',
        '10 years',
        '25 years',
        'Permanent'
    ];

    const handleFieldChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleSave = () => {
        onSave(formData);
    };

    return (
        <Window
            title={policy ? 'Edit Policy' : 'New Retention Policy'}
            modal={true}
            closable={true}
            closeAction="hide"
            onClose={onClose}
            width={600}
            height={500}
            layout="fit"
            cls="policy-editor-modal"
        >
            <FormPanel layout="vbox" padding="20">
                <TextField 
                    fieldLabel="Policy Name"
                    value={formData.name}
                    onChange={(field, value) => handleFieldChange('name', value)}
                    allowBlank={false}
                    margin="0 0 15 0"
                />

                <ComboBox 
                    fieldLabel="Category"
                    store={categories}
                    value={formData.category}
                    onChange={(field, value) => handleFieldChange('category', value)}
                    allowBlank={false}
                    margin="0 0 15 0"
                />

                <ComboBox 
                    fieldLabel="Retention Period"
                    store={retentionOptions}
                    value={formData.retentionPeriod}
                    onChange={(field, value) => handleFieldChange('retentionPeriod', value)}
                    allowBlank={false}
                    margin="0 0 15 0"
                />

                <TextArea 
                    fieldLabel="Description"
                    value={formData.description}
                    onChange={(field, value) => handleFieldChange('description', value)}
                    height={80}
                    margin="0 0 15 0"
                />

                <TextField 
                    fieldLabel="Affected Data Pattern"
                    value={formData.pattern || '/data/**/*.records'}
                    onChange={(field, value) => handleFieldChange('pattern', value)}
                    margin="0 0 20 0"
                />

                <Container layout="hbox" margin="20 0 0 0">
                    <Button 
                        text="Save Policy"
                        iconCls="x-fa fa-save"
                        ui="gov-primary"
                        flex={1}
                        margin="0 10 0 0"
                        handler={handleSave}
                    />
                    <Button 
                        text="Cancel"
                        iconCls="x-fa fa-times"
                        flex={1}
                        handler={onClose}
                    />
                </Container>
            </FormPanel>
        </Window>
    );
};

export default PolicyEditor;