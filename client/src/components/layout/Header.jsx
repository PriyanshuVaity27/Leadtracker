// client/src/components/layout/Header.jsx
import React from 'react';
import { useAuth } from '../../hooks/useAuth';
import { LogOut } from 'lucide-react';

const Header = () => {
    const { user, logout } = useAuth();

    return (
        <header className="flex items-center justify-between p-4 bg-white shadow-md border-b border-gray-200">
            <div className="text-xl font-semibold text-gray-700">
                Welcome, {user?.username.split('.')[0].toUpperCase()}!
            </div>
            <div className="flex items-center space-x-4">
                <span className={`px-3 py-1 text-sm font-medium rounded-full ${
                    user?.role === 'admin' ? 'bg-red-100 text-red-800' : 'bg-indigo-100 text-indigo-800'
                }`}>
                    {user?.role.toUpperCase()}
                </span>
                <button
                    onClick={logout}
                    className="flex items-center text-red-600 hover:text-red-800 transition duration-150"
                >
                    <LogOut className="w-5 h-5 mr-1" />
                    Logout
                </button>
            </div>
        </header>
    );
};

export default Header;