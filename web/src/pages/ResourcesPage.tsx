import React, { useState, useEffect } from 'react';
import { fetchApi } from '../api/client';
import { ResourceListing } from '../types';
import { ResourceCard } from '../components/ResourceCard';
import { Truck, Search } from 'lucide-react';

export const ResourcesPage: React.FC = () => {
  const [resources, setResources] = useState<ResourceListing[]>([]);

  useEffect(() => {
    fetchApi('/resources').then(d => setResources(d.resources || [])).catch(console.error);
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)' }}>Resource & Logistics Exchange</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Rent vehicles, cold storage trucks, warehouses, solar equipment & services.</p>
      </div>

      <div className="grid-3">
        {resources.map(r => (
          <ResourceCard key={r.id} resource={r} onBook={(id) => alert(`Rental request sent for resource ${id}`)} />
        ))}
      </div>
    </div>
  );
};
