import { useState } from 'react';
import api from '../services/api';

export const useAuth = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const login = async (username, password) => {
        setLoading(true);
        setError(null);
        try {
            // Form data for OAuth2 password flow
            const formData = new FormData();
            formData.append('username', username);
            formData.append('password', password);

            const response = await api.post('/token', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            const { access_token } = response.data;
            localStorage.setItem('token', access_token);

            // Fetch user details after login if needed, or just set logged in state
            setUser({ username });
            return true;
        } catch (err) {
            console.error("Login error:", err);
            setError(err.response?.data?.detail || 'Error al iniciar sesión');
            return false;
        } finally {
            setLoading(false);
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
    };

    return { user, login, logout, loading, error };
};
