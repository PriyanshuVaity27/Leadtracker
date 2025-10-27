// client/src/components/common/FormGenerator.jsx
import React, { useState, useEffect } from 'react';
import { ENTITY_CONFIG } from '../../lib/schemaConfig'; 
import { useMutation } from '@tanstack/react-query';
import { createEntity, updateEntity } from '../../api/entity.api';
import { Upload } from 'lucide-react'; // Example icon

/**
 * Renders a dynamic form based on entity configuration and handles submission.
 * @param {string} entityKey - The root entity name (e.g., 'Contact').
 * @param {string} currentType - The specific type/discriminator (e.g., 'Client').
 * @param {object} initialData - Optional existing data for edit mode.
 * @param {function} onClose - Function to close the modal/form on success.
 */
const FormGenerator = ({ entityKey, currentType, initialData = null, onClose }) => {
    
    // Determine the configuration and fields
    const config = ENTITY_CONFIG[entityKey];
    const fields = config?.types
        ? config.types[currentType]?.fields || []
        : config?.fields || [];
        
    const [formData, setFormData] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);

    // Populate form data for editing or set discriminator key for creation
    useEffect(() => {
        const defaultData = initialData || {};
        if (config.discriminatorKey && !defaultData[config.discriminatorKey]) {
            defaultData[config.discriminatorKey] = currentType;
        }
        setFormData(defaultData);
    }, [initialData, currentType, config]);
    
    // Mutation hook (can be streamlined into a custom hook if reused heavily)
    const mutation = useMutation({
        mutationFn: (data) => {
            const endpoint = config.endpoint || entityKey.toLowerCase();
            if (initialData) {
                // Edit Mode (Updates existing record)
                return updateEntity(endpoint, initialData._id, data);
            } else {
                // Create Mode (Creates new record)
                return createEntity(endpoint, data);
            }
        },
        onSuccess: (response) => {
            alert(`Success! ${initialData ? 'Updated' : 'Created'} record. Response: ${response.message || 'Check console.'}`);
            onClose(true); // Close and signal success
        },
        onError: (err) => {
            setError(err.response?.data?.message || `Submission failed: ${err.message}`);
            setIsSubmitting(false);
        }
    });

    // Handle standard input changes (text, number, select)
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    // Handle file changes (for Land entity)
    const handleFileChange = (e) => {
        const { name, files } = e.target;
        // NOTE: For real-world file upload, you need to use FormData, not JSON.
        // This simplified approach assumes the backend is prepared for multipart/form-data.
        // We just store the file object for demonstration.
        setFormData(prev => ({ ...prev, [name]: files[0] }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setError(null);
        setIsSubmitting(true);

        // Simple validation check (can be enhanced with library like Zod/Yup)
        const missing = fields.filter(f => f.required && !formData[f.name]);
        if (missing.length > 0) {
            setError(`Missing required field: ${missing[0].label}`);
            setIsSubmitting(false);
            return;
        }

        // Final submission (Note: File uploads require modifying this to use FormData)
        mutation.mutate(formData); 
    };
    
    // Helper function to render the correct input type
    const renderInput = (field) => {
        const commonProps = {
            id: field.name,
            name: field.name,
            value: formData[field.name] || '',
            onChange: handleChange,
            required: field.required,
            className: "w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500",
        };

        switch (field.type) {
            case 'select':
                return (
                    <select {...commonProps}>
                        <option value="">Select...</option>
                        {field.options.map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                        ))}
                    </select>
                );
            case 'textarea':
                return <textarea rows="3" {...commonProps} />;
            case 'date':
                return <input type="date" {...commonProps} />;
            case 'file':
                // Note: File input must handle file objects, not simple string values
                return (
                    <div className="flex items-center space-x-2">
                        <input 
                            type="file" 
                            name={field.name}
                            id={field.name}
                            onChange={handleFileChange} 
                            required={field.required && !initialData} // File not required on edit if already exists
                            className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                        />
                        {formData[field.name] && <span className="text-xs text-green-600">File uploaded/exists</span>}
                    </div>
                );
            default: // text, number, email, tel, url
                return <input type={field.type} {...commonProps} />;
        }
    };

    // We do NOT render the discriminator key as an input field
    const displayFields = fields.filter(f => f.name !== config.discriminatorKey);

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <h2 className="text-2xl font-bold text-indigo-700">
                {initialData ? 'Edit' : 'Create'} {currentType}
            </h2>
            
            {error && <div className="p-3 text-sm text-red-700 bg-red-100 rounded-lg">{error}</div>}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {displayFields.map((field) => (
                    <div key={field.name}>
                        <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor={field.name}>
                            {field.label} {field.required && <span className="text-red-500">*</span>}
                        </label>
                        {renderInput(field)}
                    </div>
                ))}
            </div>

            <div className="flex justify-end space-x-3 border-t pt-4">
                <button
                    type="button"
                    onClick={() => onClose(false)}
                    className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-100"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={mutation.isPending}
                    className="px-4 py-2 text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:bg-indigo-400 flex items-center"
                >
                    {mutation.isPending ? 'Saving...' : (initialData ? 'Save Changes' : 'Create Record')}
                </button>
            </div>
        </form>
    );
};

export default FormGenerator;