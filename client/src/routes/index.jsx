// client/src/routes/index.jsx
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import PrivateRoute from './PrivateRoute';

// Import Pages
import Login from '../pages/Login.jsx';
import Dashboard from '../pages/Dashboard.jsx'; 
import EntityManagementPage from '../pages/EntityManagementPage.jsx';
import PendingActionsPage from '../pages/PendingActionsPage.jsx';

const AppRouter = () => {
    return (
        <Routes>
            {/* Public Route */}
            <Route path="/login" element={<Login />} />
            
            {/* Redirect root to login */}
            <Route path="/" element={<Navigate to="/login" replace />} />

            {/* --- ADMIN ONLY Routes (Full Access) --- */}
            <Route element={<PrivateRoute allowedRoles={['admin']} />}>
                <Route path="/admin/dashboard" element={<Dashboard role="admin" />} />
                <Route path="/pending-actions" element={<PendingActionsPage />} />
                {/* Admin user management routes (Future) */}
            </Route>

            {/* --- EMPLOYEE ONLY Routes (Restricted Access) --- */}
            <Route element={<PrivateRoute allowedRoles={['employee']} />}>
                <Route path="/employee/dashboard" element={<Dashboard role="employee" />} />
            </Route>

            {/* --- SHARED / CORE ENTITY Routes (Admin & Employee) --- */}
            <Route element={<PrivateRoute allowedRoles={['admin', 'employee']} />}>
                
                {/* LEAD Tracker (Singular Entity) */}
                <Route path="/leads" element={<EntityManagementPage entityKey="Lead" />} />

                {/* LAND (Singular Entity) */}
                <Route path="/land" element={<EntityManagementPage entityKey="Land" />} />
                
                {/* CONSOLIDATED ENTITIES (Use :type URL parameter) */}
                
                {/* Contacts (e.g., /contacts/Client, /contacts/Broker) */}
                <Route path="/contacts/:type" element={<EntityManagementPage entityKey="Contact" />} />
                
                {/* Developers (e.g., /developers/DeveloperCorporate, /developers/DeveloperWarehouse) */}
                <Route path="/developers/:type" element={<EntityManagementPage entityKey="DeveloperCompany" />} />
                
                {/* Projects (e.g., /projects/ProjectCorporateOffice) */}
                <Route path="/projects/:type" element={<EntityManagementPage entityKey="Project" />} />

                {/* Inventory (e.g., /inventory/InventoryCorporateBuilding) */}
                <Route path="/inventory/:type" element={<EntityManagementPage entityKey="Inventory" />} />

            </Route>

            {/* Catch-all 404 Page */}
            <Route path="*" element={<h1 className="p-10 text-xl">404 - Page Not Found</h1>} />
        </Routes>
    );
};

export default AppRouter;