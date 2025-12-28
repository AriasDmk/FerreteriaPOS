import api from './api';

export const userService = {
    getAll: async () => {
        const response = await api.get('/users/');
        return response.data;
    },
    create: async (user) => {
        const response = await api.post('/users/', user);
        return response.data;
    },
    update: async (id, user) => {
        const response = await api.put(`/users/${id}`, user);
        return response.data;
    },
    delete: async (id) => {
        const response = await api.delete(`/users/${id}`);
        return response.data;
    }
};

export const storeSettingsService = {
    get: async () => {
        const response = await api.get('/settings/');
        return response.data;
    },
    update: async (settings) => {
        const response = await api.put('/settings/', settings);
        return response.data;
    }
};
