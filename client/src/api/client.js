// client/src/api/client.js
import axios from 'axios';

// Create an instance of Axios
const client = axios.create({
    // Uses the Vite Proxy setup in vite.config.js to forward to http://localhost:3000/api
    baseURL: '/api', 
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to attach JWT token
client.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default client;