import api from './api';

export const dashboardService = {
    getStats: async () => {
        const response = await api.get('/stats/dashboard-stats');
        return response.data;
    }
};
