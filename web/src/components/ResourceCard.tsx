import React from 'react';
import { ResourceListing } from '../types';
import { TrustBadge } from './TrustBadge';
import { Truck, MapPin, Calendar, CheckCircle } from 'lucide-react';

interface ResourceCardProps {
  resource: ResourceListing;
  onBook?: (id: string) => void;
}

export const ResourceCard: React.FC<ResourceCardProps> = ({ resource, onBook }) => {
  const photo = resource.details?.photos?.[0] || 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7';

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', padding: '0', overflow: 'hidden' }}>
      <img src={photo} alt={resource.title} style={{ width: '100%', height: '160px', objectFit: 'cover' }} />
      <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '2px 8px', borderRadius: '4px', background: 'var(--accent-light)', color: 'var(--accent-hover)', textTransform: 'uppercase' }}>
              {resource.type}
            </span>
            <TrustBadge score={resource.provider?.trustScore?.score} tier={resource.provider?.trustScore?.tier} />
          </div>

          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.4rem' }}>{resource.title}</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
            {resource.details?.description}
          </p>

          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.3rem', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <MapPin size={14} /> <span>{resource.location}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, color: 'var(--primary)' }}>
              <span>Pricing: {resource.details?.price_terms || 'Contact Provider'}</span>
            </div>
          </div>
        </div>

        <button className="btn btn-primary btn-sm" style={{ width: '100%' }} onClick={() => onBook && onBook(resource.id)}>
          <Truck size={14} /> Request / Rent Resource
        </button>
      </div>
    </div>
  );
};
