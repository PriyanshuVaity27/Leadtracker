// client/src/hooks/useEntityCRUD.js
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchEntities, createEntity, updateEntity, deleteEntity } from '../api/entity.api';
import { useAuth } from './useAuth'; // Needed to potentially check admin status for UI

/**
 * Custom hook for standard CRUD operations on discriminator-based entities.
 * @param {string} entityKey - Root entity name (e.g., 'contacts', 'projects').
 * @param {string} currentType - The specific discriminator type (e.g., 'Client', 'ProjectCoworking').
 */
export const useEntityCRUD = (entityKey, currentType) => {
    const queryClient = useQueryClient();
    const { user } = useAuth();
    
    // The query key must include the type to ensure React Query caches them separately
    const queryKey = [entityKey, currentType];

    // --- R: Read Query ---
    const { data, isLoading, isError, error, refetch } = useQuery({
        queryKey: queryKey,
        queryFn: () => fetchEntities(entityKey, currentType),
        // Data is only fetched if both parts of the key are valid (solves initial routing errors)
        enabled: !!entityKey && !!currentType,
    });

    // --- C: Create Mutation ---
    const createMutation = useMutation({
        mutationFn: (data) => createEntity(entityKey, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [entityKey] });
            alert(`${currentType} created successfully.`);
        },
        onError: (err) => {
            alert(`Creation failed: ${err.response?.data?.message || err.message}`);
        }
    });

    // --- U: Update Mutation ---
    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => updateEntity(entityKey, id, data),
        onSuccess: (response) => {
            // Check if the backend returned a pending action object or the final updated record
            const message = response.pendingAction 
                ? 'Update request submitted for Admin approval.'
                : 'Record updated successfully (Admin).';
                
            alert(message);
            queryClient.invalidateQueries({ queryKey: [entityKey] });
        },
        onError: (err) => {
            alert(`Update failed: ${err.response?.data?.message || err.message}`);
        }
    });

    // --- D: Delete Mutation ---
    const deleteMutation = useMutation({
        mutationFn: (id) => deleteEntity(entityKey, id),
        onSuccess: (response) => {
            const message = response.pendingAction 
                ? 'Deletion request submitted for Admin approval.'
                : 'Record deleted successfully (Admin).';
                
            alert(message);
            queryClient.invalidateQueries({ queryKey: [entityKey] });
        },
        onError: (err) => {
            alert(`Deletion failed: ${err.response?.data?.message || err.message}`);
        }
    });

    return {
        // Read Properties
        records: data,
        isLoading,
        isError,
        error,
        refetch,
        
        // Mutations (CRUD Actions)
        create: createMutation.mutate,
        update: updateMutation.mutate,
        del: deleteMutation.mutate,
        isMutating: createMutation.isPending || updateMutation.isPending || deleteMutation.isPending,
    };
};