// src/components/Layout/Navigation.jsx
import React from 'react';
import { Panel, TreePanel } from '@extjs/reactor';

const Navigation = ({ region, width, collapsible, split, onNavSelect }) => {
    const treeData = [
        {
            text: 'Dashboard',
            iconCls: 'x-fa fa-dashboard',
            leaf: true,
            viewIndex: 0
        },
        {
            text: 'Data Management',
            iconCls: 'x-fa fa-database',
            expanded: true,
            children: [
                {
                    text: 'Data Anonymization',
                    iconCls: 'x-fa fa-user-shield',
                    leaf: true,
                    viewIndex: 1
                },
                {
                    text: 'Data Retention',
                    iconCls: 'x-fa fa-hourglass-half',
                    leaf: true,
                    viewIndex: 4
                },
                {
                    text: 'Data Exports',
                    iconCls: 'x-fa fa-file-export',
                    leaf: true
                }
            ]
        },
        {
            text: 'Security & Access',
            iconCls: 'x-fa fa-lock',
            expanded: true,
            children: [
                {
                    text: 'Access Requests',
                    iconCls: 'x-fa fa-clipboard-check',
                    leaf: true,
                    viewIndex: 2
                },
                {
                    text: 'Authentication Log',
                    iconCls: 'x-fa fa-user-clock',
                    leaf: true,
                    viewIndex: 3
                },
                {
                    text: 'User Management',
                    iconCls: 'x-fa fa-users-cog',
                    leaf: true
                }
            ]
        },
        {
            text: 'Compliance',
            iconCls: 'x-fa fa-clipboard-list',
            children: [
                {
                    text: 'Audit Reports',
                    iconCls: 'x-fa fa-file-contract',
                    leaf: true
                },
                {
                    text: 'Policy Management',
                    iconCls: 'x-fa fa-book',
                    leaf: true
                }
            ]
        },
        {
            text: 'System Admin',
            iconCls: 'x-fa fa-cogs',
            children: [
                {
                    text: 'System Health',
                    iconCls: 'x-fa fa-heartbeat',
                    leaf: true
                },
                {
                    text: 'Configuration',
                    iconCls: 'x-fa fa-sliders-h',
                    leaf: true
                }
            ]
        }
    ];

    return (
        <Panel 
            region={region}
            width={width}
            collapsible={collapsible}
            split={split}
            title="Navigation"
            iconCls="x-fa fa-bars"
            cls="nav-panel"
            layout="fit"
        >
            <TreePanel
                rootVisible={false}
                store={{
                    root: {
                        expanded: true,
                        children: treeData
                    }
                }}
                listeners={{
                    itemClick: (tree, record) => {
                        if (record.data.viewIndex !== undefined) {
                            onNavSelect(record.data.viewIndex);
                        }
                    }
                }}
                cls="nav-tree"
            />
        </Panel>
    );
};

export default Navigation;