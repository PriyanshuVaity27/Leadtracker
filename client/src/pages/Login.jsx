// client/src/pages/Login.jsx
import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth'; 

const Login = () => {
    // Initial state set to empty strings for production use
    const [username, setUsername] = useState(''); 
    const [password, setPassword] = useState('');     
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    
    const { isAuthenticated, login } = useAuth();
    const navigate = useNavigate();

    // Redirect if already authenticated
    if (isAuthenticated) {
        const role = JSON.parse(localStorage.getItem('user'))?.role;
        const dashboardPath = role === 'admin' ? '/admin/dashboard' : '/employee/dashboard';
        return <Navigate to={dashboardPath} replace />;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            // Call login function from AuthContext/Provider
            const role = await login({ username, password });
            
            const path = role === 'admin' ? '/admin/dashboard' : '/employee/dashboard';
            navigate(path, { replace: true });

        } catch (err) {
            setError(err.message || 'Login failed. Check username and password.');
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center h-screen bg-gray-100">
            <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-xl shadow-2xl">
                <h1 className="text-3xl font-extrabold text-center text-indigo-700">
                    BuildFlowCRM Login
                </h1>
                <p className="text-center text-gray-500">Use clayton.reynolds or prathmesh.tare</p>

                {error && (
                    <div className="p-3 text-sm text-red-700 bg-red-100 rounded-lg">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="username">Username</label>
                        <input
                            id="username"
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                            placeholder="e.g., clayton.reynolds"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="password">Password</label>
                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                            placeholder="••••••••"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className={`w-full py-3 text-white font-semibold rounded-lg transition duration-200 ${
                            loading 
                                ? 'bg-indigo-400 cursor-not-allowed' 
                                : 'bg-indigo-600 hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-500/50'
                        }`}
                    >
                        {loading ? 'Logging In...' : 'Log In'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;