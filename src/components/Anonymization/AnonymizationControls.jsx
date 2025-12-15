// src/components/Anonymization/AnonymizationControls.jsx
import React from 'react';
import { Container, Button, SliderField } from '@extjs/reactor';

const AnonymizationControls = ({ level, ...props }) => {
    const [kValue, setKValue] = React.useState(25);
    const [epsilon, setEpsilon] = React.useState(0.1);

    const handleKChange = (slider, value) => {
        setKValue(value);
    };

    const handleEpsilonChange = (slider, value) => {
        setEpsilon(value);
    };

    return (
        <Container 
            layout="hbox"
            cls="anonymization-controls"
            {...props}
        >
            <div className="controls-left">
                <div className="control-group">
                    <label className="control-label">k-Anonymity Value:</label>
                    <div className="control-value">
                        <span className="value-display">k={kValue}</span>
                        <SliderField
                            minValue={1}
                            maxValue={100}
                            value={kValue}
                            onChange={handleKChange}
                            width={200}
                            margin="0 0 0 10"
                        />
                    </div>
                </div>
                
                <div className="control-group">
                    <label className="control-label">Differential Privacy (ε):</label>
                    <div className="control-value">
                        <span className="value-display">ε={epsilon.toFixed(2)}</span>
                        <SliderField
                            minValue={0.01}
                            maxValue={1.0}
                            value={epsilon}
                            step={0.01}
                            onChange={handleEpsilonChange}
                            width={200}
                            margin="0 0 0 10"
                        />
                    </div>
                </div>
            </div>

            <div className="controls-right">
                <Button 
                    text="Preview Anonymization"
                    iconCls="x-fa fa-eye"
                    ui="gov-secondary"
                    margin="0 10 0 0"
                />
                <Button 
                    text="Apply to Batch"
                    iconCls="x-fa fa-play"
                    ui="gov-primary"
                />
            </div>
        </Container>
    );
};

export default AnonymizationControls;