// src/hooks/useLocalization.js
import { useState, useEffect } from 'react';
import { storage } from '../utils/storage';

const translations = {
    en: {
        // Common
        'common.save': 'Save',
        'common.cancel': 'Cancel',
        'common.delete': 'Delete',
        'common.edit': 'Edit',
        'common.view': 'View',
        'common.search': 'Search',
        'common.filter': 'Filter',
        'common.refresh': 'Refresh',
        'common.loading': 'Loading...',
        'common.error': 'Error',
        'common.success': 'Success',
        
        // Dashboard
        'dashboard.title': 'Dashboard',
        'dashboard.welcome': 'Welcome back, {name}',
        'dashboard.citizens_served': 'Citizens Served',
        'dashboard.active_tenants': 'Active Tenants',
        'dashboard.system_uptime': 'System Uptime',
        'dashboard.pending_requests': 'Pending Requests',
        'dashboard.recent_activities': 'Recent Activities',
        'dashboard.security_overview': 'Security Overview',
        'dashboard.system_health': 'System Health',
        
        // Anonymization
        'anonymization.title': 'Data Anonymization',
        'anonymization.raw_data': 'Raw Data',
        'anonymization.anonymized_data': 'Anonymized Data',
        'anonymization.preview': 'Preview',
        'anonymization.apply': 'Apply Anonymization',
        'anonymization.level_basic': 'Basic',
        'anonymization.level_advanced': 'Advanced',
        'anonymization.level_strict': 'Strict',
        
        // Workflow
        'workflow.title': 'Access Requests',
        'workflow.new_request': 'New Request',
        'workflow.approve': 'Approve',
        'workflow.reject': 'Reject',
        'workflow.status_pending': 'Pending',
        'workflow.status_approved': 'Approved',
        'workflow.status_rejected': 'Rejected',
        'workflow.status_in_review': 'In Review',
        
        // Security
        'security.title': 'Security',
        'security.auth_log': 'Authentication Log',
        'security.zero_trust': 'Zero Trust Status',
        'security.devices': 'Devices',
        'security.alerts': 'Security Alerts',
        
        // Policy
        'policy.title': 'Policies',
        'policy.retention': 'Data Retention',
        'policy.compliance': 'Compliance',
        'policy.audit_reports': 'Audit Reports',
        
        // Errors
        'error.network': 'Network connection error',
        'error.unauthorized': 'Unauthorized access',
        'error.not_found': 'Resource not found',
        'error.validation': 'Validation error',
        'error.server': 'Server error',
        
        // Success Messages
        'success.saved': 'Saved successfully',
        'success.deleted': 'Deleted successfully',
        'success.updated': 'Updated successfully'
    },
    
    es: {
        // Spanish translations
        'common.save': 'Guardar',
        'common.cancel': 'Cancelar',
        'common.delete': 'Eliminar',
        'common.edit': 'Editar',
        'common.view': 'Ver',
        'common.search': 'Buscar',
        'common.filter': 'Filtrar',
        'common.refresh': 'Actualizar',
        'common.loading': 'Cargando...',
        'common.error': 'Error',
        'common.success': 'Éxito',
        
        'dashboard.title': 'Panel de Control',
        'dashboard.welcome': 'Bienvenido de nuevo, {name}',
        'dashboard.citizens_served': 'Ciudadanos Atendidos',
        'dashboard.active_tenants': 'Inquilinos Activos',
        'dashboard.system_uptime': 'Tiempo de Actividad',
        'dashboard.pending_requests': 'Solicitudes Pendientes',
        
        // Add more translations as needed
    }
};

export const useLocalization = () => {
    const [language, setLanguage] = useState(() => {
        const savedLang = storage.getItem('language');
        return savedLang || navigator.language.split('-')[0] || 'en';
    });

    const [translationsDict, setTranslationsDict] = useState(translations[language] || translations.en);

    useEffect(() => {
        // Load language from storage
        const savedLang = storage.getItem('language');
        if (savedLang && savedLang !== language) {
            setLanguage(savedLang);
        }
    }, []);

    useEffect(() => {
        // Update translations when language changes
        const dict = translations[language] || translations.en;
        setTranslationsDict(dict);
        storage.setItem('language', language);
        
        // Update document direction for RTL languages
        if (language === 'ar') {
            document.documentElement.dir = 'rtl';
        } else {
            document.documentElement.dir = 'ltr';
        }
    }, [language]);

    const t = (key, params = {}) => {
        let translation = translationsDict[key] || key;
        
        // Replace parameters
        Object.keys(params).forEach(param => {
            translation = translation.replace(`{${param}}`, params[param]);
        });
        
        return translation;
    };

    const changeLanguage = (lang) => {
        if (translations[lang]) {
            setLanguage(lang);
        }
    };

    const getAvailableLanguages = () => {
        return Object.keys(translations).map(code => ({
            code,
            name: getLanguageName(code),
            nativeName: getNativeLanguageName(code)
        }));
    };

    const getLanguageName = (code) => {
        const names = {
            en: 'English',
            es: 'Spanish',
            fr: 'French',
            de: 'German',
            ar: 'Arabic',
            zh: 'Chinese'
        };
        return names[code] || code;
    };

    const getNativeLanguageName = (code) => {
        const names = {
            en: 'English',
            es: 'Español',
            fr: 'Français',
            de: 'Deutsch',
            ar: 'العربية',
            zh: '中文'
        };
        return names[code] || code;
    };

    return {
        language,
        t,
        changeLanguage,
        getAvailableLanguages,
        getLanguageName,
        getNativeLanguageName
    };
};