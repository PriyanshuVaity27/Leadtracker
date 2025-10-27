// client/src/pages/PendingActionsPage.tsx
import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../hooks/useAuth';
import client from '../api/client';
import { Check, X, Clock, AlertTriangle } from 'lucide-react';

const API_PATH = '/api/pending-actions';

// --- Interface Definitions to Solve TypeScript 'any' Errors ---
interface UserRef {
    username: string;
}

interface PendingAction {
    _id: string;
    action_type: 'UPDATE' | 'DELETE'; // Solves type error on action_type enum
    related_to: string;
    related_id: string;
    requested_changes: Record<string, any>; // Represents the mixed update payload
    requestedBy: UserRef;
    createdAt: string;
}

// Interface for the Mutation variables
interface MutationVariables {
    id: string;
    action: 'approve' | 'reject'; // Solves 'action' parameter type error
}

/**
 * Handles fetching, viewing, and administering Pending Actions.
 */
const PendingActionsPage = () => {
    const { user } = useAuth();
    const queryClient = useQueryClient();
    const isAdmin = user?.role === 'admin';

    // Fetch all PENDING actions (Explicitly type the data as an array of PendingAction)
    const { data: actions, isLoading, isError, error } = useQuery<PendingAction[]>({
        queryKey: ['pendingActions'],
        queryFn: async () => {
            const response = await client.get(API_PATH);
            return response.data;
        },
        refetchInterval: 30000, 
        // Ensure initial data is an empty array if undefined to prevent map errors
        initialData: [],
    });

    // Mutation for Admin approval/rejection
    const mutation = useMutation({
        // Solves binding errors and parameter errors
        mutationFn: async ({ id, action }: MutationVariables) => {
            if (!isAdmin) throw new Error("Only Admin can perform this action.");
            const response = await client.post(`${API_PATH}/${id}/${action}`);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['pendingActions'] });
            // General invalidation to ensure related entity lists update
            queryClient.invalidateQueries({ queryKey: ['contacts'] }); 
        },
        // Solves 'err' parameter error
        onError: (err: any) => { 
            console.error("Action failed:", err);
            alert(`Error processing action: ${err.response?.data?.message || err.message}`);
        }
    });

    // Solves 'id' and 'actionType' parameter errors
    const handleAction = (id: string, actionType: 'approve' | 'reject') => { 
        if (window.confirm(`Are you sure you want to ${actionType.toUpperCase()} this request? This action is irreversible.`)) {
            // Use mutation.isPending instead of mutation.isLoading (FIX)
            if (!mutation.isPending) {
                mutation.mutate({ id, action: actionType }); 
            }
        }
    };

    if (isLoading) return <div className="text-center py-10 text-indigo-600">Loading Pending Actions...</div>;
    if (isError) return <div className="text-center py-10 text-red-600 flex items-center justify-center"><AlertTriangle className="w-5 h-5 mr-2" /> Error fetching data.</div>;

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-extrabold text-gray-800 border-b pb-3">
                <Clock className="inline w-7 h-7 mr-2 text-yellow-600" /> Pending Actions Queue
            </h1>
            
            <p className="text-gray-600">
                {isAdmin 
                    ? `Admin: ${actions.length} requests require immediate attention.`
                    : `Employee: Viewing status of your ${actions.length} pending requests.`
                }
            </p>

            <div className="space-y-4">
                {actions.length === 0 ? (
                    <div className="p-6 bg-white rounded-lg shadow text-center text-gray-500 border border-gray-200">
                        No pending actions found in your queue. 🎉
                    </div>
                ) : (
                    actions.map(action => (
                        <div key={action._id} className="p-4 bg-white rounded-lg shadow border-l-4 border-yellow-500 flex justify-between items-start">
                            
                            {/* Action Details */}
                            <div>
                                <p className="font-semibold text-lg text-gray-800">
                                    <span className={`px-2 py-0.5 rounded text-xs font-bold mr-2 ${
                                        action.action_type === 'DELETE' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
                                    }`}>
                                        {action.action_type}
                                    </span>
                                    Request on: {action.related_to}
                                </p>
                                
                                <p className="text-sm text-gray-600 mt-1">
                                    Requested by: <span className="font-medium text-indigo-600">
                                        {action.requestedBy?.username || 'Unknown User'}
                                    </span> on {new Date(action.createdAt).toLocaleDateString()}
                                </p>
                                
                                <p className="text-xs text-gray-500 mt-1">
                                    Target ID: {action.related_id}
                                </p>

                                {/* Show Requested Changes for UPDATE */}
                                {action.action_type === 'UPDATE' && action.requested_changes && (
                                    <div className="mt-2 p-2 bg-gray-50 border rounded text-xs text-gray-700 max-w-lg">
                                        <span className="font-semibold">Changes:</span> 
                                        {JSON.stringify(action.requested_changes).substring(0, 100)}...
                                    </div>
                                )}
                            </div>

                            {/* Action Buttons (Admin Only) */}
                            {isAdmin && (
                                <div className="space-x-2 flex-shrink-0">
                                    <button
                                        onClick={() => handleAction(action._id, 'approve')}
                                        className="bg-green-600 text-white p-2 rounded-full hover:bg-green-700 transition disabled:opacity-50"
                                        disabled={mutation.isPending} // FIX: Use isPending
                                        title="Approve and Execute Change"
                                    >
                                        <Check className="w-5 h-5" />
                                    </button>
                                    <button
                                        onClick={() => handleAction(action._id, 'reject')}
                                        className="bg-red-600 text-white p-2 rounded-full hover:bg-red-700 transition disabled:opacity-50"
                                        disabled={mutation.isPending} // FIX: Use isPending
                                        title="Reject Request"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
            {mutation.isPending && <p className="text-center text-indigo-600 mt-4 font-medium">Processing action, please wait...</p>}
        </div>
    );
};

export default PendingActionsPage;