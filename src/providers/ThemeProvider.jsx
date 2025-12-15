// src/providers/ThemeProvider.jsx
import React, { createContext, useState, useContext, useEffect } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
    const [theme, setTheme] = useLocalStorage('theme', 'light');
    const [accentColor, setAccentColor] = useLocalStorage('accentColor', '#0066cc');

    useEffect(() => {
        // Apply theme to document
        document.documentElement.setAttribute('data-theme', theme);
        document.documentElement.style.setProperty('--gov-accent', accentColor);
    }, [theme, accentColor]);

    const toggleTheme = () => {
        setTheme(prev => prev === 'light' ? 'dark' : 'light');
    };

    const setCustomTheme = (newTheme, newAccentColor) => {
        setTheme(newTheme);
        if (newAccentColor) {
            setAccentColor(newAccentColor);
        }
    };

    const themeConfig = {
        light: {
            background: '#ffffff',
            surface: '#f8f9fa',
            text: '#212529',
            border: '#dee2e6'
        },
        dark: {
            background: '#121212',
            surface: '#1e1e1e',
            text: '#ffffff',
            border: '#2d2d2d'
        }
    };

    const value = {
        theme,
        accentColor,
        themeConfig: themeConfig[theme] || themeConfig.light,
        toggleTheme,
        setTheme: setCustomTheme,
        setAccentColor
    };

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};