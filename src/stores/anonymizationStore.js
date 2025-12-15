// src/stores/anonymizationStore.js
export const anonymizationStore = {
    data: [
        {
            id: 1,
            batchId: 'BATCH-2024-001',
            recordsProcessed: 50000,
            anonymizationLevel: 'advanced',
            status: 'completed',
            processedBy: 'system_auto',
            timestamp: '2024-01-15T13:15:00',
            riskScore: 'Low (2/10)'
        },
        {
            id: 2,
            batchId: 'BATCH-2024-002',
            recordsProcessed: 25000,
            anonymizationLevel: 'strict',
            status: 'processing',
            processedBy: 'data_analyst_3',
            timestamp: '2024-01-15T12:30:00',
            riskScore: 'Medium (4/10)'
        }
    ]
};