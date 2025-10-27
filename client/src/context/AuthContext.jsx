// client/src/context/AuthContext.jsx
import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { login as loginApi } from '../api/auth.api'; // Use alias for API call

const AuthContext = createContext();
const API_BASE_URL = '/api/auth'; 

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    // Load session from local storage on mount
    useEffect(() => {
        const token = localStorage.getItem('token');
        const userData = JSON.parse(localStorage.getItem('user'));

        if (token && userData) {
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            setUser(userData);
        }
        setLoading(false);
    }, []);

    const login = async (credentials) => {
        setLoading(true);
        try {
            const { token, ...userData } = await loginApi(credentials);

            // Save token and user data to local storage
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(userData));
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            setUser(userData);
            
            return userData.role; 

        } catch (error) {
            throw new Error(error.response?.data?.message || 'Login failed. Check server status.');
        } finally {
            setLoading(false);
        }
    };

    const logout = () => {
        localStorage.clear();
        delete axios.defaults.headers.common['Authorization'];
        setUser(null);
        navigate('/login', { replace: true });
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, logout, isAuthenticated: !!user }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);