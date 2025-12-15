// src/stores/policyStore.js
export const policyStore = {
    data: [
        {
            id: 'POL-HEALTH-001',
            name: 'Healthcare Records Retention',
            description: 'Standard medical records retention per National Archives Act',
            category: 'Medical History & Diagnoses',
            retentionPeriod: '25 years from last activity',
            status: 'active',
            lastExecuted: '2024-01-01 02:00',
            nextExecution: '2024-02-01 02:00',
            affectedRecords: 2120450,
            anonymizationSchedule: {
                immediate: ['Contact information', 'Exact addresses'],
                after6Months: ['Specific medication details'],
                after5Years: ['Doctor\'s notes', 'Specific test results']
            }
        }
    ]
};