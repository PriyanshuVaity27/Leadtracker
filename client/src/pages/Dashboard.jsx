// client/src/pages/Dashboard.jsx
import React from 'react';
import { useQuery } from '@tanstack/react-query';
import client from '../api/client';
import { Clock, User, Briefcase, TrendingUp } from 'lucide-react';

// --- MOCK API FETCHING ---
const fetchDashboardStats = async (role) => {
    // Replace this with a real API call later if you build a dedicated dashboard endpoint.
    // const response = await client.get(`/dashboard/stats?role=${role}`);
    // return response.data;
    
    if (role === 'admin') {
        return { totalLeads: 450, pendingApprovals: 12, totalUsers: 4, totalInventory: 980 };
    }
    return { myLeads: 150, bossLeads: 200, pendingRequests: 3, totalInventory: 980 };
};

const Dashboard = ({ role }) => {
    const { data: stats, isLoading, isError } = useQuery({
        queryKey: ['dashboardStats', role],
        queryFn: () => fetchDashboardStats(role),
    });

    if (isLoading) return <div className="text-center py-10">Loading Dashboard Data...</div>;
    if (isError) return <div className="text-center py-10 text-red-600">Error loading dashboard stats.</div>;

    const isAdmin = role === 'admin';

    const renderStatCard = (title, value, icon, color) => (
        <div className={`bg-white p-6 rounded-xl shadow-lg border-b-4 ${color}`}>
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm font-medium text-gray-500">{title}</p>
                    <p className="text-3xl font-extrabold text-gray-900 mt-1">{value}</p>
                </div>
                {React.createElement(icon, { className: "w-8 h-8 text-gray-400" })}
            </div>
        </div>
    );

    return (
        <div className="space-y-8">
            <h1 className="text-4xl font-extrabold text-gray-900">
                Welcome, {role.charAt(0).toUpperCase() + role.slice(1)}!
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {isAdmin ? (
                    <>
                        {renderStatCard('Total Leads', stats.totalLeads, TrendingUp, 'border-indigo-500')}
                        {renderStatCard('Total Inventory', stats.totalInventory, Briefcase, 'border-green-500')}
                        {renderStatCard('Pending Approvals', stats.pendingApprovals, Clock, 'border-yellow-500')}
                        {renderStatCard('Total Users', stats.totalUsers, User, 'border-red-500')}
                    </>
                ) : (
                    <>
                        {renderStatCard('My Leads', stats.myLeads, TrendingUp, 'border-indigo-500')}
                        {renderStatCard('Boss/Team Leads', stats.bossLeads, TrendingUp, 'border-gray-500')}
                        {renderStatCard('Pending Requests', stats.pendingRequests, Clock, 'border-yellow-500')}
                        {renderStatCard('Total Inventory', stats.totalInventory, Briefcase, 'border-green-500')}
                    </>
                )}
            </div>

            <div className="pt-4 border-t">
                <h2 className="text-2xl font-bold text-gray-700">Recent Activity</h2>
                <div className="mt-4 p-6 bg-white rounded-xl shadow-lg">
                    <p className="text-gray-500">
                        {isAdmin
                            ? 'Admin view ready: Check the Pending Actions queue for updates.'
                            : 'Employee view ready: Start navigating through your assigned entities (Leads, Contacts, etc.).'}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;