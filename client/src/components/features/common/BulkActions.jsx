// client/src/components/features/common/BulkActions.jsx
import React, { useState, useRef } from 'react';
import { Download, Upload } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import client from '../../../api/client';

const BulkActions = ({ entityKey }) => {
    const [selectedFile, setSelectedFile] = useState(null);
    const fileInputRef = useRef(null);

    // --- EXPORT Logic ---
    const exportData = async () => {
        try {
            alert(`Starting export for ${entityKey}... This may take a moment.`);
            const response = await client.get(`/import-export/export/${entityKey}`, {
                responseType: 'blob', // Important for handling file downloads
            });

            // Create a blob URL and click to download
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `${entityKey}_Export_${Date.now()}.xlsx`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
            alert('Export successful!');
        } catch (error) {
            alert(`Export failed: ${error.response?.data?.message || error.message}`);
        }
    };

    // --- IMPORT Logic ---
    const importMutation = useMutation({
        mutationFn: async (file) => {
            if (!file) throw new Error("Please select a file to upload.");
            
            const formData = new FormData();
            // 'importFile' MUST match the field name defined in upload.middleware.js
            formData.append('importFile', file); 

            const response = await client.post(`/import-export/import/${entityKey}`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data', // Necessary for file uploads
                },
            });
            return response.data;
        },
        onSuccess: (data) => {
            alert(data.message);
            setSelectedFile(null);
            if (fileInputRef.current) fileInputRef.current.value = null;
            // Invalidate the cache to show new data
            // queryClient.invalidateQueries({ queryKey: [entityKey] }); 
        },
        onError: (err) => {
            alert(`Import failed: ${err.response?.data?.message || err.message}`);
        }
    });

    const handleFileChange = (e) => {
        setSelectedFile(e.target.files[0]);
    };

    const handleImportSubmit = (e) => {
        e.preventDefault();
        importMutation.mutate(selectedFile);
    };

    return (
        <div className="flex items-center space-x-4 p-4 bg-white rounded-lg shadow-inner">
            
            {/* Export Button */}
            <button
                onClick={exportData}
                className="flex items-center px-4 py-2 text-sm font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700 transition"
            >
                <Download className="w-4 h-4 mr-2" /> Export to Excel
            </button>

            {/* Import Form */}
            <form onSubmit={handleImportSubmit} className="flex items-center space-x-2">
                <input
                    type="file"
                    ref={fileInputRef}
                    accept=".xlsx, .csv"
                    onChange={handleFileChange}
                    className="w-48 text-sm text-gray-500 file:mr-4 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700"
                    required
                />
                <button
                    type="submit"
                    disabled={importMutation.isPending || !selectedFile}
                    className="flex items-center px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition disabled:bg-indigo-400"
                >
                    <Upload className="w-4 h-4 mr-2" /> 
                    {importMutation.isPending ? 'Importing...' : 'Bulk Import'}
                </button>
            </form>
        </div>
    );
};

export default BulkActions;