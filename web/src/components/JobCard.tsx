import React from 'react';
import { JobListing } from '../types';
import { Briefcase, MapPin, DollarSign, Send } from 'lucide-react';

interface JobCardProps {
  job: JobListing;
  onApply?: (id: string) => void;
}

export const JobCard: React.FC<JobCardProps> = ({ job, onApply }) => {
  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{job.title}</h3>
          <span style={{ fontSize: '0.75rem', padding: '2px 8px', borderRadius: '4px', background: 'var(--primary-light)', color: 'var(--primary)', fontWeight: 600 }}>
            {job.details?.job_type || 'Full-time'}
          </span>
        </div>

        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
          {job.details?.description}
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '1rem' }}>
          {job.skills?.map((sk, idx) => (
            <span key={idx} style={{ fontSize: '0.75rem', background: '#F3F4F6', color: '#374151', padding: '2px 8px', borderRadius: '4px' }}>
              {sk}
            </span>
          ))}
        </div>

        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            <MapPin size={14} /> {job.details?.location || 'India'}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontWeight: 700, color: 'var(--success)' }}>
            ₹{((job.details?.salary_min || 1800000) / 100000).toFixed(0)}L - ₹{((job.details?.salary_max || 2800000) / 100000).toFixed(0)}L / yr
          </span>
        </div>
      </div>

      <button className="btn btn-accent btn-sm" onClick={() => onApply && onApply(job.id)}>
        <Send size={14} /> Apply via TieUP Verified Resume
      </button>
    </div>
  );
};
