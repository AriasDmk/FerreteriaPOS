import api from './api';

export const saleService = {
    create: async (saleData) => {
        // saleData should be { items: [{ product_id: 1, quantity: 2 }, ...] }
        const response = await api.post('/sales/', saleData);
        return response.data;
    },

    getAll: async () => {
        const response = await api.get('/sales/');
        return response.data;
    }
};
