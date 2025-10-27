// client/src/pages/EntityManagementPage.jsx
import React, { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { ENTITY_CONFIG } from '../lib/schemaConfig'; 
import { useEntityCRUD } from '../hooks/useEntityCRUD'; // Consolidated hook import

// --- UPDATED IMPORTS ---
import EntityTable from '../components/common/EntityTable.jsx'; // <-- RENAMED COMPONENT IMPORT
import TypeSelector from '../components/common/TypeSelector';
import FormGenerator from '../components/common/FormGenerator';
import BulkActions from '../components/features/common/BulkActions'; 
// --- REMOVED: useQuery, useMutation, useQueryClient, client (all handled by useEntityCRUD) ---


const EntityManagementPage = ({ entityKey }) => {
    const { type } = useParams();
    const { user } = useAuth();
    
    // State for UI management
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [selectedRecord, setSelectedRecord] = useState(null); // Used for Edit mode
    
    // --- 1. Configuration Determination ---
    const config = ENTITY_CONFIG[entityKey];
    const currentType = config?.types ? type : entityKey;
    const pageTitle = config?.title;
    const endpoint = config?.endpoint;
    
    // --- 2. Hook Usage (Consolidated Data and CRUD Functions) ---
    const {
        records,
        isLoading,
        isError,
        error,
        del: deleteRecord, // Function to trigger deletion
        isMutating
    } = useEntityCRUD(endpoint, currentType); 

    // Determine the fields array for Table and Form
    const fields = useMemo(() => {
        if (config?.types) {
            return config.types[currentType]?.fields || [];
        }
        return config?.fields || [];
    }, [config, currentType]);
    
    // --- 3. Action Handlers ---
    const handleEdit = (record) => {
        setSelectedRecord(record);
        setIsFormOpen(true);
    };

    const handleDelete = (record) => {
        const actionType = user.role === 'admin' ? 'permanently delete' : 'request deletion for';
        if (!window.confirm(`Are you sure you want to ${actionType} this record?`)) {
            return;
        }
        
        // Call the simplified delete function from the CRUD hook
        deleteRecord(record._id); 
    };

    const handleCloseForm = (didSubmit) => {
        setIsFormOpen(false);
        setSelectedRecord(null); // Exit Edit mode
        if (didSubmit) {
            // The CRUD hook invalidates the cache on success.
            console.log("Form closed after submission. CRUD hook handles refetching.");
        }
    };
    
    // --- UI RENDERING ---
    if (!config) return <h1 className="text-xl text-red-600 py-10">Configuration not found for {entityKey}</h1>;
    if (isLoading) return <div className="text-center py-10 text-indigo-600">Loading {pageTitle}...</div>;
    if (isError) return <div className="text-center py-10 text-red-600">Error fetching data: {error.message}</div>;

    const formattedType = (currentType || entityKey).replace(/([A-Z])/g, ' $1').trim();

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-extrabold text-gray-900 border-b pb-3">
                {pageTitle} {currentType && `- ${formattedType}`}
            </h1>
            
            {/* 1. Type Selector (Only for consolidated entities) */}
            {config.types && (<TypeSelector entityKey={entityKey} />)}
            
            {/* 2. Main Actions */}
            <div className="flex justify-between items-center">
                <button 
                    onClick={() => { setIsFormOpen(true); setSelectedRecord(null); }}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
                >
                    + Add New {formattedType}
                </button>
                <div className="text-sm text-gray-500">Total Records: {records?.length || 0}</div>
            </div>
            
            {/* 3. Bulk Actions (Import/Export) */}
            <BulkActions entityKey={endpoint} /> 

            {/* 4. Form Modal/Panel */}
            {isFormOpen && (
                <div className="bg-white p-6 shadow-2xl rounded-lg">
                    <FormGenerator 
                        entityKey={entityKey}
                        currentType={currentType}
                        onClose={handleCloseForm}
                        initialData={selectedRecord} // Enables Edit mode
                    />
                </div>
            )}
            
            {/* 5. Data Display Table */}
            <div className="mt-6">
                {/* USE RENAMED COMPONENT HERE */}
                <EntityTable 
                    records={records}
                    fields={fields}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    entityKey={entityKey}
                />
            </div>
            
            {/* Display loading state for mutations */}
            {isMutating && <p className="mt-4 text-center text-red-500">Processing request...</p>}
        </div>
    );
};

export default EntityManagementPage;