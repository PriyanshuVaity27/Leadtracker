// client/src/lib/schemaConfig.js

// NOTE: This must be fully populated with all 23 entity fields for the dynamic page to work.
// Use the final, unique discriminator names defined in the backend.

const commonContactFields = [
    { name: 'first_name', label: 'First Name', type: 'text', required: true },
    { name: 'contact_no', label: 'Contact No', type: 'tel', required: true },
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'city', label: 'City', type: 'text', required: true },
    // ... add all 12 contact fields
];

export const ENTITY_CONFIG = {
    // --- 1. LEAD TRACKER (Singular) ---
    Lead: {
        endpoint: 'leads',
        title: 'Lead Tracker',
        fields: [
            { name: 'client_company', label: 'Client Company', type: 'text', required: true },
            { name: 'status', label: 'Status', type: 'select', options: ['New Lead', 'Hot', 'Warm'] },
            // ... all 22 lead fields
        ]
    },

    // --- 2. CONTACT TYPES (5 Discriminators) ---
    Contact: {
        endpoint: 'contacts',
        title: 'Contacts Management',
        discriminatorKey: 'contact_type',
        types: {
            Client: { label: 'Client Contact', fields: commonContactFields },
            Developer: { label: 'Developer Contact', fields: commonContactFields },
            IndividualOwner: { label: 'Individual Owner Contact', fields: commonContactFields },
            Broker: { label: 'Broker Contact', fields: commonContactFields },
            Other: { label: 'Other Contact', fields: commonContactFields },
        }
    },

    // --- 3. DEVELOPER COMPANY TYPES (4 Discriminators) ---
    DeveloperCompany: {
        endpoint: 'developers',
        title: 'Developer Companies',
        discriminatorKey: 'company_type',
        types: {
            // NOTE: Using the final unique names here
            DeveloperCorporate: { label: 'Corporate Developer', fields: [{ name: 'no_of_buildings', label: 'No. of Buildings', type: 'number' }] },
            DeveloperCoworking: { label: 'Coworking Developer', fields: [{ name: 'no_of_coworking_spaces', label: 'No. of Spaces', type: 'number' }] },
            DeveloperWarehouse: { label: 'Warehouse Developer', fields: [{ name: 'no_of_warehouses', label: 'No. of Warehouses', type: 'number' }] },
            DeveloperMall: { label: 'Mall Developer', fields: [{ name: 'no_of_malls', label: 'No. of Malls', type: 'number' }] },
        }
    },
    
    // --- 4. PROJECT TYPES (4 Discriminators) ---
    Project: {
        endpoint: 'projects',
        title: 'Project Inventory',
        discriminatorKey: 'project_type',
        types: {
            // NOTE: Using the final unique names here
            ProjectCorporateOffice: { label: 'Corporate Project', fields: [{ name: 'no_of_floors', label: 'No. of Floors', type: 'number' }] },
            ProjectCoworking: { label: 'Coworking Project', fields: [{ name: 'no_of_seats', label: 'No. of Seats', type: 'number' }] },
            ProjectWarehouse: { label: 'Warehouse Project', fields: [{ name: 'warehouse_name', label: 'Warehouse Name', type: 'text' }] },
            ProjectMall: { label: 'Mall Project', fields: [{ name: 'mall_name', label: 'Mall Name', type: 'text' }] },
        }
    },

    // ... (Add Inventory and Land configurations similarly)
    Inventory: { endpoint: 'inventory', title: 'Inventory Listings', discriminatorKey: 'inventory_type', types: {/* ... */}},
    Land: { endpoint: 'land', title: 'Land Parcels', fields: [/* ... */]},
};