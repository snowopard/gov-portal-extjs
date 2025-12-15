// src/stores/workflowStore.js
export const workflowStore = {
    data: [
        {
            id: 'REQ-2024-0015',
            requester: {
                name: 'Dr. Emily Chen',
                department: 'Healthcare Analytics',
                role: 'Senior Data Scientist'
            },
            purpose: 'COVID-19 vaccination trend analysis',
            dataScope: 'Anonymized health records (2020-2023)',
            recordsRequested: 500000,
            status: 'pending',
            submittedDate: '2024-01-14',
            riskLevel: 'low',
            approvalFlow: [
                { stage: 'Manager Review', status: 'completed', approver: 'Dr. Raj Patel', timestamp: '2024-01-14 10:30' },
                { stage: 'Data Officer', status: 'in-progress', dueBy: '2024-01-17' },
                { stage: 'Security Clearance', status: 'pending', dueBy: '2024-01-18' },
                { stage: 'Final Audit', status: 'pending' }
            ]
        },
        {
            id: 'REQ-2024-0016',
            requester: {
                name: 'James Wilson',
                department: 'Finance Department',
                role: 'Audit Manager'
            },
            purpose: 'Tax compliance analysis for Q4 2023',
            dataScope: 'Financial records (2021-2023)',
            recordsRequested: 250000,
            status: 'under-review',
            submittedDate: '2024-01-13',
            riskLevel: 'medium',
            approvalFlow: [
                { stage: 'Manager Review', status: 'completed', approver: 'Sarah Johnson', timestamp: '2024-01-14 09:15' },
                { stage: 'Data Officer', status: 'in-progress', dueBy: '2024-01-16' },
                { stage: 'Security Clearance', status: 'pending', dueBy: '2024-01-17' }
            ]
        }
    ],

    getById: function(id) {
        return this.data.find(item => item.id === id);
    },

    approveRequest: function(id) {
        const item = this.getById(id);
        if (item) {
            item.status = 'approved';
            return true;
        }
        return false;
    },

    rejectRequest: function(id, reason) {
        const item = this.getById(id);
        if (item) {
            item.status = 'rejected';
            item.rejectionReason = reason;
            return true;
        }
        return false;
    },

    reload: function() {
        // Simulate API call
        console.log('Reloading workflow store...');
        return Promise.resolve(this.data);
    }
};