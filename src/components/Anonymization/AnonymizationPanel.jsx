// src/components/Anonymization/AnonymizationPanel.jsx
import React, { useState } from 'react';
import { Panel, Container, Button, ComboBox, FieldSet } from '@extjs/reactor';
import DataComparison from './DataComparison';
import AnonymizationControls from './AnonymizationControls';

const AnonymizationPanel = ({ title, iconCls }) => {
    const [anonymizationLevel, setAnonymizationLevel] = useState('advanced');
    const [selectedData, setSelectedData] = useState('medical');

    const anonymizationLevels = [
        { value: 'basic', text: 'Basic Anonymization' },
        { value: 'advanced', text: 'Advanced (k-anonymity)' },
        { value: 'strict', text: 'Strict (Differential Privacy)' }
    ];

    const dataTypes = [
        { value: 'medical', text: 'Medical Records' },
        { value: 'financial', text: 'Financial Data' },
        { value: 'demographic', text: 'Demographic Info' },
        { value: 'contact', text: 'Contact Information' }
    ];

    return (
        <Panel 
            title={title}
            iconCls={iconCls}
            layout="vbox"
            cls="anonymization-panel"
            padding="20"
        >
            {/* Control Bar */}
            <Container layout="hbox" margin="0 0 20 0" cls="control-bar">
                <FieldSet 
                    title="Anonymization Settings"
                    layout="hbox"
                    flex={1}
                    padding="10"
                >
                    <ComboBox
                        fieldLabel="Data Type"
                        store={dataTypes}
                        value={selectedData}
                        onChange={setSelectedData}
                        width={200}
                        margin="0 20 0 0"
                    />
                    
                    <ComboBox
                        fieldLabel="Anonymization Level"
                        store={anonymizationLevels}
                        value={anonymizationLevel}
                        onChange={setAnonymizationLevel}
                        width={250}
                        margin="0 20 0 0"
                    />
                    
                    <Button 
                        text="Apply to All"
                        iconCls="x-fa fa-bolt"
                        ui="gov-primary"
                        margin="0 20 0 0"
                    />
                    
                    <Button 
                        text="Export Configuration"
                        iconCls="x-fa fa-download"
                        ui="gov-secondary"
                    />
                </FieldSet>
            </Container>

            {/* Main Split View */}
            <Container layout="hbox" flex={1} cls="split-view-container">
                {/* Raw Data Panel */}
                <Panel 
                    title="Raw Citizen Data"
                    iconCls="x-fa fa-exclamation-triangle"
                    flex={1}
                    margin="0 10 0 0"
                    cls="raw-data-panel"
                    layout="fit"
                >
                    <DataComparison 
                        mode="raw"
                        dataType={selectedData}
                        height="100%"
                    />
                </Panel>

                {/* Anonymized Data Panel */}
                <Panel 
                    title="Anonymized Data"
                    iconCls="x-fa fa-user-shield"
                    flex={1}
                    cls="anonymized-data-panel"
                    layout="fit"
                >
                    <DataComparison 
                        mode="anonymized"
                        dataType={selectedData}
                        level={anonymizationLevel}
                        height="100%"
                    />
                </Panel>
            </Container>

            {/* Anonymization Controls */}
            <AnonymizationControls 
                margin="20 0 0 0"
                level={anonymizationLevel}
            />
        </Panel>
    );
};

export default AnonymizationPanel;