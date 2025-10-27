// client/vite.config.js

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Required for the MERN stack architecture
const BACKEND_PORT = 3000; 

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [
        // 1. Essential plugin for handling React JSX and HMR
        react(), 
    ],
    
    server: {
        port: 5000, // Frontend client runs on port 5000
        
        // 2. Proxy configuration to forward API requests to the backend
        proxy: {
            '/api': {
                target: `http://localhost:${BACKEND_PORT}`, // Redirects to Node/Express server
                changeOrigin: true,
                secure: false,
            },
        },
    },
    
    // 3. Tailwind CSS is configured via postcss.config.js, so no specific Vite plugin is needed here.
    // The build process automatically picks up PostCSS configuration.
});