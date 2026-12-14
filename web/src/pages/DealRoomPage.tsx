import React, { useState, useEffect } from 'react';
import { fetchApi } from '../api/client';
import { DealRoom, DealMilestone } from '../types';
import { FileText, CheckCircle, Clock, Plus, Shield, Download } from 'lucide-react';

export const DealRoomPage: React.FC = () => {
  const [dealRoom, setDealRoom] = useState<DealRoom | null>(null);
  const [milestones, setMilestones] = useState<DealMilestone[]>([]);
  const [status, setStatus] = useState<string>('negotiating');
  const [newMilestoneTitle, setNewMilestoneTitle] = useState('');

  useEffect(() => {
    fetchApi('/deal-rooms/dr1')
      .then(d => {
        if (d.dealRoom) setDealRoom(d.dealRoom);
        if (d.milestones) setMilestones(d.milestones);
      })
      .catch(console.error);
  }, []);

  const handleUpdateStatus = async (newStatus: string) => {
    setStatus(newStatus);
    if (dealRoom) {
      await fetchApi(`/deal-rooms/${dealRoom.id}/terms`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus })
      });
    }
  };

  const handleAddMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMilestoneTitle.trim() || !dealRoom) return;

    try {
      const data = await fetchApi(`/deal-rooms/${dealRoom.id}/milestones`, {
        method: 'POST',
        body: JSON.stringify({ title: newMilestoneTitle, deadline: '2026-12-01' })
      });
      setMilestones(prev => [...prev, data.milestone]);
      setNewMilestoneTitle('');
    } catch (e) {
      setMilestones(prev => [
        ...prev,
        {
          id: `ms_${Date.now()}`,
          deal_room_id: dealRoom.id,
          title: newMilestoneTitle,
          deadline: '2026-12-01',
          status: 'pending'
        }
      ]);
      setNewMilestoneTitle('');
    }
  };

  const toggleMilestoneStatus = (msId: string) => {
    setMilestones(prev =>
      prev.map(m =>
        m.id === msId
          ? { ...m, status: m.status === 'completed' ? 'in_progress' : 'completed' }
          : m
      )
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
      {/* Deal Room Header */}
      <div className="card" style={{ background: 'linear-gradient(135deg, var(--primary) 0%, #0F2548 100%)', color: '#FFF' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
              <Shield size={24} style={{ color: 'var(--accent)' }} />
              <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>TieUP Secure Investment Deal Room</h1>
            </div>
            <p style={{ color: '#D1D5DB', fontSize: '0.9rem' }}>
              Target Business: <strong>KrishiVeda AI - Smart Solar Hydro-Pumps</strong>
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.8rem', color: '#D1D5DB' }}>Agreement Status:</span>
            <select
              value={status}
              onChange={e => handleUpdateStatus(e.target.value)}
              style={{
                padding: '0.5rem 1rem',
                borderRadius: 'var(--radius-md)',
                background: 'var(--accent)',
                color: 'var(--text-primary)',
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="draft">Drafting Terms</option>
              <option value="negotiating">Negotiating</option>
              <option value="agreed">Terms Agreed</option>
              <option value="signed">Deal Signed & Executed</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid-2">
        {/* Term Sheet Summary */}
        <div className="card">
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '1rem' }}>
            Structured Term Sheet Proposal
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', background: 'var(--bg-main)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Proposed Investment:</span>
              <strong style={{ color: 'var(--primary)', fontSize: '1.1rem' }}>{dealRoom?.terms?.investment_amount || '₹2,50,00,000'}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Equity Percentage:</span>
              <strong style={{ color: 'var(--accent-hover)', fontSize: '1.1rem' }}>{dealRoom?.terms?.equity_percentage || '12.5%'}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Valuation Cap:</span>
              <strong>{dealRoom?.terms?.valuation_cap || '₹20,00,00,000'}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-muted)' }}>Bilateral NDA Status:</span>
              <span style={{ color: 'var(--success)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <CheckCircle size={16} /> Signed & Sealed
              </span>
            </div>
          </div>

          <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem' }}>Encrypted Vault Documents</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', border: '1px solid var(--surface-border)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FileText size={18} style={{ color: 'var(--primary)' }} />
                <div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>KrishiVeda_PitchDeck_2026.pdf</div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>3.4 MB • Encrypted Supabase Storage</span>
                </div>
              </div>
              <button className="btn btn-outline btn-sm" onClick={() => alert('Downloading encrypted document via signed URL...')}>
                <Download size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Milestone Progress Tracker */}
        <div className="card">
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '1rem' }}>
            Deal Execution Milestones
          </h3>

          <form onSubmit={handleAddMilestone} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <input
              type="text"
              placeholder="Add new milestone (e.g. Audit check)..."
              value={newMilestoneTitle}
              onChange={e => setNewMilestoneTitle(e.target.value)}
              style={{ flex: 1, padding: '0.6rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--surface-border)', fontSize: '0.88rem' }}
            />
            <button type="submit" className="btn btn-primary btn-sm">
              <Plus size={16} /> Add
            </button>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {milestones.map(ms => (
              <div
                key={ms.id}
                onClick={() => toggleMilestoneStatus(ms.id)}
                style={{
                  padding: '0.85rem',
                  borderRadius: 'var(--radius-md)',
                  border: ms.status === 'completed' ? '1px solid var(--success)' : '1px solid var(--surface-border)',
                  background: ms.status === 'completed' ? '#ECFDF5' : 'var(--surface)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  {ms.status === 'completed' ? <CheckCircle size={20} style={{ color: 'var(--success)' }} /> : <Clock size={20} style={{ color: 'var(--warning)' }} />}
                  <div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 600, textDecoration: ms.status === 'completed' ? 'line-through' : 'none' }}>
                      {ms.title}
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Target Deadline: {ms.deadline}</span>
                  </div>
                </div>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '2px 8px', borderRadius: '4px', background: ms.status === 'completed' ? '#6EE7B7' : '#FDE68A' }}>
                  {ms.status.toUpperCase()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
