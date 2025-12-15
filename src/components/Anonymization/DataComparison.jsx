// src/components/Anonymization/DataComparison.jsx
import React from 'react';
import { Container } from '@extjs/reactor';

const DataComparison = ({ mode, dataType, level, height }) => {
    const getDataByType = (type) => {
        switch(type) {
            case 'medical':
                return {
                    raw: {
                        patientId: 'P-7890-2345-6789',
                        fullName: 'Johnathan Michael Smith',
                        diagnosis: 'Type 2 Diabetes with Hypertension',
                        medication: 'Metformin 500mg, Lisinopril 10mg',
                        lastVisit: '2024-01-15',
                        doctor: 'Dr. Sarah Johnson'
                    },
                    anonymized: {
                        patientId: 'ANO-7X9Y-2Z4W',
                        fullName: '[ANONYMIZED]',
                        diagnosis: 'Endocrine Disorder [GENERALIZED]',
                        medication: 'Antidiabetic Medication [CATEGORY]',
                        lastVisit: 'Q1 2024 [QUARTER]',
                        doctor: '[REDACTED]'
                    }
                };
            case 'financial':
                return {
                    raw: {
                        citizenId: 'CIT-1234-5678',
                        income: '$75,430 annually',
                        taxPaid: '$15,086',
                        investments: '$45,000',
                        bank: 'Government Bank SG',
                        accountNumber: '001-2345678-9'
                    },
                    anonymized: {
                        citizenId: 'ANO-A1B2-C3D4',
                        income: '$70k-80k range',
                        taxPaid: '[BUCKETIZED]',
                        investments: '[ANONYMIZED]',
                        bank: '[REDACTED]',
                        accountNumber: '[REDACTED]'
                    }
                };
            default:
                return {
                    raw: {},
                    anonymized: {}
                };
        }
    };

    const data = getDataByType(dataType);
    const displayData = mode === 'raw' ? data.raw : data.anonymized;

    return (
        <Container 
            layout="vbox"
            cls={`data-comparison ${mode}`}
            style={{ height }}
            scrollable="y"
            padding="20"
        >
            <div className="data-header">
                <h3>{mode === 'raw' ? 'Raw Data' : 'Anonymized Data'}</h3>
                <div className="data-subtitle">
                    {mode === 'raw' ? 'Sensitive Information' : `${level} Anonymization Applied`}
                </div>
            </div>

            <div className="data-fields">
                {Object.entries(displayData).map(([key, value]) => (
                    <div key={key} className="data-field">
                        <div className="field-label">
                            {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}:
                        </div>
                        <div className={`field-value ${value.includes('[ANONYMIZED]') || value.includes('[REDACTED]') ? 'anonymized' : ''}`}>
                            {value}
                        </div>
                    </div>
                ))}
            </div>

            {mode === 'anonymized' && (
                <div className="anonymization-stats">
                    <div className="stat-item">
                        <span className="stat-label">k-Anonymity:</span>
                        <span className="stat-value">k=25</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-label">Differential Privacy:</span>
                        <span className="stat-value">ε=0.1</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-label">Risk Score:</span>
                        <span className="stat-value low-risk">Low (2/10)</span>
                    </div>
                </div>
            )}
        </Container>
    );
};

export default DataComparison;