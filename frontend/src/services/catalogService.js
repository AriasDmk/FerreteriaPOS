import api from './api';

export const catalogService = {
    getCategories: async () => {
        const response = await api.get('/categories/');
        return response.data;
    },

    getBrands: async () => {
        const response = await api.get('/brands/');
        return response.data;
    },

    getUnits: async () => {
        const response = await api.get('/units/');
        return response.data;
    }
};
