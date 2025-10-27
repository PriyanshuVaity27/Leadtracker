// server/src/services/inventory.service.js

const { Inventory } = require('../models/Inventory.model');
const pendingActionService = require('./pendingAction.service'); // <-- REQUIRED for final RBAC integration

// --- Helper: RBAC Filter Generator ---
/**
 * Generates the MongoDB filter based on the user's role.
 */
const generateRbacFilter = (user) => {
    if (user.role === 'admin') return {};
    return {
        $or: [
            { createdBy: user._id },
            { ownerBossId: user.boss_id }
        ]
    };
};

// --- CRUD Operations ---

// C: CREATE Inventory 
const createInventory = async (inventoryData, user) => {
    const ownerBossId = user.role === 'admin' ? user._id : user.boss_id;
    
    // UPDATED: Use the new unique discriminator names
    const validTypes = ['InventoryCorporateBuilding', 'InventoryManagedOffice', 'InventoryWarehouse', 'InventoryRetailMall'];
    if (!inventoryData.inventory_type || !validTypes.includes(inventoryData.inventory_type)) {
        throw new Error(`Invalid or missing inventory_type. Must be one of: ${validTypes.join(', ')}.`);
    }

    const newInventory = await Inventory.create({
        ...inventoryData,
        createdBy: user._id,
        ownerBossId: ownerBossId
    });
    return newInventory;
};

// R: READ All Inventory (Filters by RBAC and optional type)
const getAllInventory = async (user, inventoryType) => {
    const rbacFilter = generateRbacFilter(user);
    const filter = { ...rbacFilter };
    if (inventoryType) {
        filter.inventory_type = inventoryType;
    }
    return await Inventory.find(filter).sort({ createdAt: -1 });
};

// R: READ Single Inventory Item (Ensures user has visibility)
const getInventoryItemById = async (inventoryId, user) => {
    const rbacFilter = generateRbacFilter(user);
    const item = await Inventory.findOne({ _id: inventoryId, ...rbacFilter });
    
    if (!item) {
        throw new Error('Inventory item not found or access denied.');
    }
    return item;
};

// U: UPDATE Inventory (Integrated Logic)
const updateInventory = async (inventoryId, updateData, user) => {
    const inventory = await Inventory.findById(inventoryId);

    if (!inventory) throw new Error('Inventory not found.');

    if (user.role === 'admin') {
        // Admin updates directly
        return Inventory.findByIdAndUpdate(inventoryId, updateData, { new: true, runValidators: true });
    } else {
        // Employee logic: Must be their own record
        if (inventory.createdBy.toString() !== user._id.toString()) {
            throw new Error('Permission denied. Employees can only submit update requests for their own records.');
        }
        
        // --- FINAL INTEGRATION: Create Pending Action ---
        const action = await pendingActionService.createPendingAction('Inventory', inventoryId, 'UPDATE', updateData, user);
        return { message: 'Update request submitted for Admin approval.', pendingAction: action };
    }
};

// D: DELETE Inventory (Integrated Logic)
const deleteInventory = async (inventoryId, user) => {
    const inventory = await Inventory.findById(inventoryId);

    if (!inventory) throw new Error('Inventory not found.');

    if (user.role === 'admin') {
        // Admin deletes directly
        await Inventory.deleteOne({ _id: inventoryId });
        return { message: 'Inventory item deleted successfully.' };
    } else {
        // Employee logic: Must be their own record
        if (inventory.createdBy.toString() !== user._id.toString()) {
            throw new Error('Permission denied. Employees can only submit deletion requests for their own records.');
        }
        
        // --- FINAL INTEGRATION: Create Pending Action ---
        const action = await pendingActionService.createPendingAction('Inventory', inventoryId, 'DELETE', null, user);
        return { message: 'Deletion request submitted for Admin approval.', pendingAction: action };
    }
};

module.exports = { 
    createInventory, 
    getAllInventory, 
    getInventoryItemById, 
    updateInventory, 
    deleteInventory 
};