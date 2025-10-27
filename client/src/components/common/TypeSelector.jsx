// client/src/components/common/TypeSelector.jsx
import React from 'react';
import { NavLink, useParams } from 'react-router-dom';
import { ENTITY_CONFIG } from '../../lib/schemaConfig';

/**
 * Renders a set of horizontal tabs/links to navigate between different discriminator types
 * (e.g., Client, Broker, IndividualOwner for the Contact entity).
 * @param {string} entityKey - The root entity name (e.g., 'Contact', 'DeveloperCompany').
 */
const TypeSelector = ({ entityKey }) => {
    const { type: currentType } = useParams();
    const config = ENTITY_CONFIG[entityKey];
    
    // Safety check for entities that don't have types (like Lead or Land)
    if (!config || !config.types) return null;

    const typeEntries = Object.entries(config.types);
    const basePath = `/${config.endpoint}`; // e.g., /contacts, /developers

    return (
        <div className="bg-white p-3 rounded-lg shadow-md border border-gray-200">
            <h3 className="text-sm font-semibold text-gray-700 mb-2 border-b pb-2">
                Select {config.title.replace(' Management', '')} Type
            </h3>
            <div className="flex flex-wrap gap-2">
                {typeEntries.map(([typeKey, typeConfig]) => (
                    <NavLink
                        key={typeKey}
                        to={`${basePath}/${typeKey}`}
                        className={({ isActive }) =>
                            `px-4 py-2 text-sm font-medium rounded-full transition duration-150 ${
                                isActive || typeKey === currentType
                                    ? 'bg-indigo-600 text-white shadow-lg'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`
                        }
                    >
                        {/* Uses the 'label' from schemaConfig */}
                        {typeConfig.label}
                    </NavLink>
                ))}
            </div>
        </div>
    );
};

export default TypeSelector;