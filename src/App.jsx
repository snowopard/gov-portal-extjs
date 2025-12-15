// src/App.jsx
import React, { useState } from 'react';
import { Viewport, Panel, TabPanel } from '@extjs/reactor';
import Header from './components/Layout/Header';
import Navigation from './components/Layout/Navigation';
import DashboardPanel from './components/Dashboard/DashboardPanel';
import AnonymizationPanel from './components/Anonymization/AnonymizationPanel';
import WorkflowPanel from './components/Workflow/WorkflowPanel';
import SecurityPanel from './components/Security/SecurityPanel';
import PolicyPanel from './components/Policy/PolicyPanel';
import './styles/gov-theme.scss';

const App = () => {
    const [activeTab, setActiveTab] = useState(0);

    return (
        <Viewport layout="border" cls="gov-viewport">
            <Header region="north" height={70} />
            
            <Navigation 
                region="west" 
                width={250} 
                collapsible={true}
                split={true}
                onNavSelect={setActiveTab}
            />
            
            <TabPanel 
                region="center" 
                activeTab={activeTab}
                tabBar={{
                    docked: 'top',
                    layout: { pack: 'start' }
                }}
                cls="main-tabpanel"
            >
                <DashboardPanel 
                    title="Dashboard"
                    iconCls="x-fa fa-dashboard"
                    layout="fit"
                    padding="20"
                />
                <AnonymizationPanel 
                    title="Data Anonymization"
                    iconCls="x-fa fa-user-shield"
                />
                <WorkflowPanel 
                    title="Access Requests"
                    iconCls="x-fa fa-clipboard-check"
                />
                <SecurityPanel 
                    title="Authentication Log"
                    iconCls="x-fa fa-lock"
                />
                <PolicyPanel 
                    title="Retention Policies"
                    iconCls="x-fa fa-hourglass-half"
                />
            </TabPanel>
        </Viewport>
    );
};

export default App;