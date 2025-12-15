// src/components/Layout/Footer.jsx
import React from 'react';
import { Panel } from '@extjs/reactor';

const Footer = ({ region }) => {
    const currentYear = new Date().getFullYear();
    
    return (
        <Panel 
            region={region}
            height={40}
            cls="gov-footer"
            bodyPadding="10 25"
        >
            <div className="footer-content">
                <div className="footer-left">
                    <span className="footer-text">© {currentYear} Government Data Portal v2.4.1</span>
                    <span className="footer-separator">|</span>
                    <span className="footer-status">
                        <span className="status-indicator online"></span>
                        System Status: Operational
                    </span>
                </div>
                <div className="footer-right">
                    <span className="footer-item">Last Updated: Today 14:30</span>
                    <span className="footer-separator">|</span>
                    <span className="footer-item">Security Level: TOP SECRET</span>
                    <span className="footer-separator">|</span>
                    <span className="footer-item">Environment: Production</span>
                </div>
            </div>
        </Panel>
    );
};

export default Footer;