// src/components/Layout/Viewport.jsx
import React from 'react';
import { Container } from '@extjs/reactor';

const Viewport = ({ children, layout, cls }) => {
    return (
        <Container 
            layout={layout}
            cls={cls}
            fullscreen={true}
        >
            {children}
        </Container>
    );
};

export default Viewport;