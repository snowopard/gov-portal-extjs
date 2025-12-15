// src/components/Layout/Header.jsx
import React from 'react';
import { Panel, Container, Button } from '@extjs/reactor';
import SecurityBadge from '../Common/SecurityBadge';

const Header = ({ region, height }) => {
    return (
        <Panel 
            region={region}
            height={height}
            layout="hbox"
            cls="gov-header-panel"
            bodyPadding="10 25"
        >
            {/* Government Logo & Title */}
            <Container 
                layout="hbox" 
                width={350} 
                cls="gov-logo-container"
                alignItems="center"
            >
                <div className="gov-logo">
                    <svg width="40" height="40" viewBox="0 0 40 40">
                        <path d="M20 0C8.96 0 0 8.96 0 20C0 31.04 8.96 40 20 40C31.04 40 40 31.04 40 20C40 8.96 31.04 0 20 0ZM12 30V7L22 17L32 7V30H12Z" 
                              fill="#003366"/>
                    </svg>
                </div>
                <div className="gov-title">
                    <h1 className="gov-title-main">GovSecure Data Portal</h1>
                    <span className="gov-title-sub">Multi-Tenant Citizen Data Platform</span>
                </div>
            </Container>

            {/* Spacer */}
            <Container flex={1} />

            {/* Security & User Controls */}
            <Container 
                layout="hbox" 
                width={600}
                cls="header-controls"
                alignItems="center"
            >
                <SecurityBadge level="top-secret" text="TOP SECRET" margin="0 15 0 0" />
                
                <Button 
                    text="System Dashboard"
                    iconCls="x-fa fa-tachometer-alt"
                    ui="gov-primary"
                    margin="0 15 0 0"
                    handler={() => console.log('Dashboard clicked')}
                />
                
                <Button 
                    text="Audit Log"
                    iconCls="x-fa fa-clipboard-list"
                    ui="gov-secondary"
                    margin="0 15 0 0"
                />
                
                {/* User Profile */}
                <div className="user-profile">
                    <div className="user-avatar">
                        <span className="avatar-initials">AS</span>
                        <div className="avatar-status online"></div>
                    </div>
                    <div className="user-info">
                        <div className="user-name">Dr. Alex Snowopard</div>
                        <div className="user-role">Technical Architect</div>
                        <div className="user-clearance">Clearance: Level 5</div>
                    </div>
                </div>
            </Container>
        </Panel>
    );
};

export default Header;