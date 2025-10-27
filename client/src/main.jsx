// client/src/main.jsx (Ensure this import exists)
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css'; // <-- THIS is the entry point for Tailwind CSS
// ... other imports

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* ... providers ... */}
    <App />
  </React.StrictMode>,
);// client/src/main.jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx'; // <-- MUST be correctly imported
import './styles/index.css'; 

// Initialize the Query Client
const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <App /> {/* <-- App is correctly wrapped by AuthProvider */}
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>,
);