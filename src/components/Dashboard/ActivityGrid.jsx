// src/components/Dashboard/ActivityGrid.jsx
import React from 'react';
import { Grid } from '@extjs/reactor';

const ActivityGrid = ({ title, store, ...props }) => {
    const columns = [
        {
            text: 'Time',
            dataIndex: 'timestamp',
            width: 120,
            renderer: (value) => {
                const date = new Date(value);
                return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            }
        },
        {
            text: 'User',
            dataIndex: 'user',
            width: 150
        },
        {
            text: 'Action',
            dataIndex: 'action',
            flex: 1,
            renderer: (value) => `<span class="action-text">${value}</span>`
        },
        {
            text: 'Department',
            dataIndex: 'department',
            width: 150
        },
        {
            text: 'Status',
            dataIndex: 'status',
            width: 100,
            renderer: (value) => {
                const statusConfig = {
                    completed: { cls: 'status-completed', text: '✓' },
                    processing: { cls: 'status-processing', text: '⏳' },
                    failed: { cls: 'status-failed', text: '✗' }
                };
                const config = statusConfig[value] || { cls: '', text: '' };
                return `<span class="status-badge ${config.cls}">${config.text}</span>`;
            }
        }
    ];

    return (
        <Grid
            title={title}
            store={store}
            columns={columns}
            cls="activity-grid"
            {...props}
        />
    );
};

export default ActivityGrid;