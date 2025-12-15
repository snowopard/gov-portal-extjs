// src/components/Common/AuditTimeline.jsx
import React from 'react';
import { formatRelativeTime } from '../../utils/dateUtils';

const AuditTimeline = ({ events, height = 400, showDateHeaders = true }) => {
    const groupEventsByDate = (events) => {
        const groups = {};
        
        events.forEach(event => {
            const date = new Date(event.timestamp).toDateString();
            if (!groups[date]) {
                groups[date] = [];
            }
            groups[date].push(event);
        });
        
        return groups;
    };

    const getEventIcon = (actionType) => {
        const icons = {
            create: '📝',
            update: '✏️',
            delete: '🗑️',
            login: '🔐',
            logout: '🚪',
            export: '📤',
            import: '📥',
            approve: '✅',
            reject: '❌',
            view: '👁️',
            download: '⬇️',
            upload: '⬆️'
        };
        
        return icons[actionType] || '📋';
    };

    const getEventColor = (actionType) => {
        const colors = {
            create: '#10b981',
            update: '#3b82f6',
            delete: '#ef4444',
            login: '#8b5cf6',
            logout: '#6b7280',
            export: '#f59e0b',
            import: '#6366f1',
            approve: '#10b981',
            reject: '#ef4444'
        };
        
        return colors[actionType] || '#6b7280';
    };

    const renderEvent = (event, index) => {
        const timestamp = new Date(event.timestamp);
        const icon = getEventIcon(event.actionType);
        const color = getEventColor(event.actionType);

        return (
            <div key={index} className="timeline-event group">
                <div className="event-timeline">
                    <div 
                        className="event-dot"
                        style={{ backgroundColor: color }}
                    />
                    {index < events.length - 1 && (
                        <div className="event-line" />
                    )}
                </div>
                
                <div className="event-content">
                    <div className="event-header">
                        <div className="event-icon" style={{ color }}>
                            {icon}
                        </div>
                        <div className="event-summary">
                            <span className="event-user font-semibold">
                                {event.user}
                            </span>
                            <span className="event-action">
                                {event.action}
                            </span>
                        </div>
                        <div className="event-time text-sm text-gray-500">
                            {timestamp.toLocaleTimeString([], { 
                                hour: '2-digit', 
                                minute: '2-digit' 
                            })}
                        </div>
                    </div>
                    
                    {event.details && (
                        <div className="event-details mt-1 text-sm text-gray-600">
                            {event.details}
                        </div>
                    )}
                    
                    {event.resource && (
                        <div className="event-resource mt-1">
                            <span className="text-xs px-2 py-1 bg-gray-100 rounded">
                                {event.resource}
                            </span>
                        </div>
                    )}
                </div>
            </div>
        );
    };

    if (showDateHeaders) {
        const groupedEvents = groupEventsByDate(events);
        const dates = Object.keys(groupedEvents);

        return (
            <div className="audit-timeline" style={{ height }}>
                <div className="timeline-container">
                    {dates.map(date => (
                        <div key={date} className="timeline-date-group">
                            <div className="date-header">
                                <div className="date-line" />
                                <span className="date-label">
                                    {new Date(date).toLocaleDateString([], {
                                        weekday: 'long',
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric'
                                    })}
                                </span>
                                <div className="date-line" />
                            </div>
                            
                            <div className="date-events">
                                {groupedEvents[date].map((event, index) => 
                                    renderEvent(event, index)
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="audit-timeline" style={{ height }}>
            <div className="timeline-container">
                {events.map((event, index) => renderEvent(event, index))}
            </div>
        </div>
    );
};

export default AuditTimeline;