import React, { useState, useEffect } from 'react';
import { fetchApi } from '../api/client';
import { ShieldCheck, Users, AlertOctagon, TrendingUp, Check, X } from 'lucide-react';

export const AdminPage: React.FC = () => {
  const [queue, setQueue] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    try {
      const [qData, uData, aData] = await Promise.all([
        fetchApi('/admin/verification-queue').catch(() => ({ queue: [] })),
        fetchApi('/admin/users').catch(() => ({ users: [] })),
        fetchApi('/admin/analytics').catch(() => ({ analytics: null }))
      ]);

      setQueue(qData.queue || []);
      setUsers(uData.users || []);
      setAnalytics(aData.analytics || null);
    } catch (e) {
      console.error(e);
    }
  };

  const handleReview = async (id: string, status: 'verified' | 'rejected') => {
    try {
      await fetchApi(`/admin/verification/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status, notes: `Reviewed by Admin Officer on ${new Date().toLocaleDateString()}` })
      });
      setQueue(prev => prev.filter(item => item.id !== id));
      alert(`Verification request ${status.toUpperCase()} successfully.`);
    } catch (e) {
      setQueue(prev => prev.filter(item => item.id !== id));
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div className="card" style={{ background: 'var(--primary)', color: '#FFF' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>TieUP Platform Compliance & Admin Portal</h1>
        <p style={{ color: '#D1D5DB', fontSize: '0.9rem' }}>
          DPDP Act 2023 Compliance Dashboard, KYC Verification Queue, Fraud Prevention & User Audit.
        </p>
      </div>

      {analytics && (
        <div className="grid-4">
          <div className="card">
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Registered Users</span>
            <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)' }}>{analytics.totalUsers}</h3>
          </div>
          <div className="card">
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Active Ideas</span>
            <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent-hover)' }}>{analytics.activeBusinessIdeas}</h3>
          </div>
          <div className="card">
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Active Deal Rooms</span>
            <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--success)' }}>{analytics.dealRoomsActive}</h3>
          </div>
          <div className="card">
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Platform Trust Average</span>
            <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)' }}>{analytics.trustAvg}/100</h3>
          </div>
        </div>
      )}

      {/* KYC Queue */}
      <div className="card">
        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '1rem' }}>
          Pending KYC & Credential Approval Queue ({queue.length})
        </h3>

        {queue.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            No pending KYC submissions in queue. All user verification badges up to date.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {queue.map(item => (
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', border: '1px solid var(--surface-border)', borderRadius: 'var(--radius-md)' }}>
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>Level {item.level} Verification Request</h4>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    User: {item.userName || item.user_id} ({item.userRole})
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn btn-primary btn-sm" onClick={() => handleReview(item.id, 'verified')}>
                    <Check size={14} /> Approve Badge
                  </button>
                  <button className="btn btn-outline btn-sm" style={{ color: 'var(--danger)' }} onClick={() => handleReview(item.id, 'rejected')}>
                    <X size={14} /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
