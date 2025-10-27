// client/src/routes/PrivateRoute.jsx
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import AppLayout from '../components/layout/AppLayout';

const PrivateRoute = ({ allowedRoles = ['admin', 'employee'] }) => {
    const { user, loading, isAuthenticated } = useAuth();

    if (loading) {
        return <div className="flex justify-center items-center h-screen text-indigo-600">Loading Application...</div>;
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    // Check if the authenticated user's role is permitted for this route
    const hasAccess = allowedRoles.includes(user.role);

    if (isAuthenticated && hasAccess) {
        // Render the children pages inside the main layout
        return <AppLayout><Outlet /></AppLayout>;
    } else {
        // Redirect unauthorized users to their designated dashboard
        const redirectPath = user.role === 'admin' ? '/admin/dashboard' : '/employee/dashboard';
        return <Navigate to={redirectPath} replace />;
    }
};

export default PrivateRoute;