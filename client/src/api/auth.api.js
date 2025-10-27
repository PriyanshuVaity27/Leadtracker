// client/src/api/auth.api.js
import client from './client';

export const login = async (credentials) => {
    const response = await client.post('/auth/login', credentials);
    return response.data; // Returns { token, _id, username, role, boss_id }
};

export const getUserProfile = async () => {
    const response = await client.get('/auth/profile');
    return response.data;
};