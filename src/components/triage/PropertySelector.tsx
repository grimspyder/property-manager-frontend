import { useState, useEffect } from 'react';

export interface Property {
  id: string;
  name: string;
  address?: string;
}

interface PropertySelectorProps {
  value?: string;
  onChange?: (unitId: string) => void;
  disabled?: boolean;
  properties?: Property[];
}

// Mock properties for now - in production this would come from an API
const mockProperties: Property[] = [
  { id: 'unit-1', name: 'Sunset Apartments - Unit 101', address: '123 Sunset Blvd' },
  { id: 'unit-2', name: 'Sunset Apartments - Unit 102', address: '123 Sunset Blvd' },
  { id: 'unit-3', name: 'Oak Street Condo - Unit 201', address: '456 Oak Street' },
  { id: 'unit-4', name: 'Oak Street Condo - Unit 202', address: '456 Oak Street' },
  { id: 'unit-5', name: 'Marina View - Unit 301', address: '789 Marina Dr' },
];

export function PropertySelector({
  value,
  onChange,
  disabled = false,
  properties = mockProperties,
}: PropertySelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');

  const selectedProperty = properties.find((p) => p.id === value);

  const filtered = properties.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.address?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium">Property / Unit</label>
      <div className="relative">
        <button
          type="button"
          disabled={disabled}
          onClick={() => !disabled && setIsOpen(!isOpen)}
          className={`
            w-full flex items-center justify-between px-3 py-2 rounded-lg border
            text-left bg-background
            ${isOpen ? 'border-primary ring-1 ring-primary' : 'border-border'}
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-primary/50'}
          `}
        >
          <span className={selectedProperty ? 'text-foreground' : 'text-muted-foreground'}>
            {selectedProperty ? selectedProperty.name : 'Select a property...'}
          </span>
          <span className="text-muted-foreground">▼</span>
        </button>

        {isOpen && (
          <div className="absolute z-50 w-full mt-1 bg-background border border-border rounded-lg shadow-lg overflow-hidden">
            <div className="p-2 border-b border-border">
              <input
                type="text"
                placeholder="Search properties..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full px-2 py-1 text-sm bg-transparent border-none outline-none"
                autoFocus
              />
            </div>
            <div className="max-h-60 overflow-y-auto">
              {filtered.length === 0 ? (
                <div className="px-3 py-4 text-center text-muted-foreground text-sm">
                  No properties found
                </div>
              ) : (
                filtered.map((property) => (
                  <button
                    key={property.id}
                    type="button"
                    onClick={() => {
                      onChange?.(property.id);
                      setIsOpen(false);
                      setSearch('');
                    }}
                    className={`
                      w-full px-3 py-2 text-left hover:bg-accent
                      ${property.id === value ? 'bg-primary/10' : ''}
                    `}
                  >
                    <div className="font-medium text-sm">{property.name}</div>
                    {property.address && (
                      <div className="text-xs text-muted-foreground">{property.address}</div>
                    )}
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
