import React, { useState, useEffect } from 'react';
import { fetchApi } from '../api/client';
import { JobListing } from '../types';
import { JobCard } from '../components/JobCard';
import { Briefcase } from 'lucide-react';

export const JobsPage: React.FC = () => {
  const [jobs, setJobs] = useState<JobListing[]>([]);

  useEffect(() => {
    fetchApi('/jobs').then(d => setJobs(d.jobs || [])).catch(console.error);
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)' }}>Startup Job & Talent Match Portal</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Apply to verified high-growth startups with TieUP Level 6 Skill Credentials.</p>
      </div>

      <div className="grid-2">
        {jobs.map(j => (
          <JobCard key={j.id} job={j} onApply={(id) => alert(`Application submitted for job ${id}!`)} />
        ))}
      </div>
    </div>
  );
};
