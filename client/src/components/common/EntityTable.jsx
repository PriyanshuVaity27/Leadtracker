// client/src/components/common/EntityTable.jsx
import React from 'react';
import { Edit, Trash, Loader } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

/**
 * Renders a dynamic data table for any entity type. (Renamed from DataTable)
 * @param {Array} records - The array of records to display.
 * @param {Array} fields - The array of field definitions from schemaConfig.
 * @param {function} onEdit - Callback function to open the form in edit mode.
 * @param {function} onDelete - Callback function to trigger delete/pending delete.
 */
const EntityTable = ({ records, fields, onEdit, onDelete, entityKey }) => {
    const { user } = useAuth();
    const isAdmin = user?.role === 'admin';

    // Headers are derived from the fields defined in schemaConfig, using a maximum of 6 fields for display.
    const displayFields = fields.filter(f => f.name !== 'isPending' && f.name !== 'createdBy' && f.name !== 'ownerBossId').slice(0, 6);
    const headers = displayFields.map(f => f.label);

    if (!records || records.length === 0) {
        return (
            <div className="text-center py-10 text-gray-500">
                No {entityKey} records found. Click "Add New" to begin.
            </div>
        );
    }

    // Helper to extract nested values (e.g., file_uploads.property_card)
    const getNestedValue = (record, fieldName) => {
        try {
            // Safely navigate nested objects
            return fieldName.split('.').reduce((obj, key) => obj[key], record);
        } catch (e) {
            return '';
        }
    };

    return (
        <div className="overflow-x-auto shadow-lg rounded-lg border border-gray-200">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                    <tr>
                        {headers.map((header, index) => (
                            <th key={index} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                {header}
                            </th>
                        ))}
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Actions
                        </th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {records.map((record) => {
                        const isPending = record.isPending;
                        // FIX: Ensure both values are treated as strings before comparison.
                        const isOwnedByCurrentUser = record.createdBy?.toString() === user._id?.toString();

                        return (
                            <tr key={record._id} className={isPending ? 'bg-yellow-50' : ''}>
                                {displayFields.map((field, index) => (
                                    <td key={index} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {field.name.endsWith('_id') 
                                            ? <span className="font-mono text-xs">{getNestedValue(record, field.name)}</span>
                                            : getNestedValue(record, field.name)?.toString().substring(0, 30) || 'N/A'}
                                    </td>
                                ))}
                                
                                {/* Actions Cell */}
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    {isPending ? (
                                        <span className="inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full text-yellow-800 bg-yellow-200">
                                            <Loader className="w-4 h-4 mr-1 animate-spin" />
                                            Pending Admin Approval
                                        </span>
                                    ) : (
                                        <div className="flex justify-end space-x-2">
                                            <button
                                                onClick={() => onEdit(record)}
                                                className="text-indigo-600 hover:text-indigo-900 p-1 rounded-full hover:bg-indigo-50 transition"
                                                title={isAdmin ? "Edit Directly" : "Request Update"}
                                            >
                                                <Edit className="w-5 h-5" />
                                            </button>
                                            <button
                                                onClick={() => onDelete(record)}
                                                className="text-red-600 hover:text-red-900 p-1 rounded-full hover:bg-red-50 transition disabled:opacity-50"
                                                title={isAdmin ? "Delete Directly" : "Request Deletion"}
                                                // Employee can only request deletion on their own records
                                                disabled={!isAdmin && !isOwnedByCurrentUser} 
                                            >
                                                <Trash className="w-5 h-5" />
                                            </button>
                                        </div>
                                    )}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
};

export default EntityTable;