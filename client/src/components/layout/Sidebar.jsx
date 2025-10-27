// client/src/components/layout/Sidebar.jsx
import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth'; 
import { Home, Users, Briefcase, Factory, FileText, Clock, TrendingUp, DollarSign } from 'lucide-react'; // Example Icons

// Define navigation structure based on role
const SIDEBAR_LINKS = {
    ADMIN: [
        { name: 'Dashboard', path: '/admin/dashboard', icon: Home },
        { name: 'Leads', path: '/leads', icon: TrendingUp },
        { name: 'Contacts', path: '/contacts/Client', icon: Users },
        { name: 'Developers', path: '/developers/DeveloperCorporate', icon: Briefcase },
        { name: 'Projects', path: '/projects/ProjectCorporateOffice', icon: Factory },
        { name: 'Inventory', path: '/inventory/InventoryCorporateBuilding', icon: DollarSign },
        { name: 'Land', path: '/land', icon: FileText },
        { name: 'Pending Actions', path: '/pending-actions', icon: Clock },
    ],
    EMPLOYEE: [
        { name: 'Dashboard', path: '/employee/dashboard', icon: Home },
        { name: 'Leads', path: '/leads', icon: TrendingUp },
        { name: 'Contacts', path: '/contacts/Client', icon: Users },
        { name: 'Projects', path: '/projects/ProjectCorporateOffice', icon: Factory },
        { name: 'Inventory', path: '/inventory/InventoryCorporateBuilding', icon: DollarSign },
        { name: 'Land', path: '/land', icon: FileText },
    ],
};

const Sidebar = () => {
    const { user } = useAuth();
    // Default to Employee view if user data is somehow incomplete
    const role = user?.role.toUpperCase() || 'EMPLOYEE'; 
    const links = SIDEBAR_LINKS[role];

    return (
        <div className="flex flex-col w-64 h-full bg-gray-800 text-white p-4 shadow-2xl">
            <div className="text-2xl font-bold text-indigo-400 mb-6 border-b border-gray-700 pb-3">
                BuildFlowCRM - {role}
            </div>
            <nav className="flex-1 space-y-2">
                {links.map((link) => (
                    <NavLink
                        key={link.name}
                        to={link.path}
                        className={({ isActive }) =>
                            `flex items-center p-3 rounded-lg transition duration-200 ${
                                isActive 
                                    ? 'bg-indigo-600 text-white font-semibold' 
                                    : 'hover:bg-gray-700 text-gray-300'
                            }`
                        }
                        // Use the correct path structure for NavLink
                        end={!link.path.includes('/:')}
                    >
                        {React.createElement(link.icon, { className: "w-5 h-5 mr-3" })}
                        {link.name}
                    </NavLink>
                ))}
            </nav>
            {/* You can add user profile links or settings here */}
        </div>
    );
};

export default Sidebar;