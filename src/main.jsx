// src/main.jsx
import React from 'react';
import { Reactor } from '@extjs/reactor';
import { launch } from '@extjs/ext-react';
import App from './App';

// Initialize ExtJS Reactor
Reactor.init();

// Launch the application
launch(<App />);