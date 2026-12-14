import React, { useState, useEffect } from 'react';
import { fetchApi } from '../api/client';
import { BusinessIdea } from '../types';
import { BusinessCard } from '../components/BusinessCard';
import { ComparisonModal } from '../components/ComparisonModal';
import { Search, Filter, Plus, Building2 } from 'lucide-react';

export const BusinessesPage: React.FC = () => {
  const [businesses, setBusinesses] = useState<BusinessIdea[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [stage, setStage] = useState('');
  const [comparedItems, setComparedItems] = useState<BusinessIdea[]>([]);
  const [isCompareOpen, setIsCompareOpen] = useState(false);

  useEffect(() => {
    loadBusinesses();
  }, [category, stage]);

  const loadBusinesses = async () => {
    try {
      const query = new URLSearchParams();
      if (category) query.append('category', category);
      if (stage) query.append('stage', stage);
      const data = await fetchApi(`/businesses?${query.toString()}`);
      setBusinesses(data.businesses || []);
    } catch (e) {
      console.error(e);
    }
  };

  const handleCompareToggle = (b: BusinessIdea) => {
    if (comparedItems.some(item => item.id === b.id)) {
      setComparedItems(comparedItems.filter(item => item.id !== b.id));
    } else {
      if (comparedItems.length >= 3) {
        alert('You can compare a maximum of 3 business ideas at a time.');
        return;
      }
      setComparedItems([...comparedItems, b]);
    }
  };

  const filtered = businesses.filter(b => 
    b.title.toLowerCase().includes(search.toLowerCase()) || 
    b.details.problem?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)' }}>Discover Business Ideas & Startups</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Vetted startups seeking capital, machinery, and key team members.</p>
        </div>

        {comparedItems.length > 0 && (
          <button className="btn btn-accent" onClick={() => setIsCompareOpen(true)}>
            Compare Selected ({comparedItems.length}/3)
          </button>
        )}
      </div>

      {/* Filter Bar */}
      <div className="card" style={{ padding: '1rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, minWidth: '220px', background: 'var(--bg-main)', padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-md)' }}>
          <Search size={18} style={{ color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Search by keywords (AgriTech, IoT, UPI)..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ background: 'transparent', border: 'none', outline: 'none', width: '100%', fontSize: '0.9rem' }}
          />
        </div>

        <select
          value={category}
          onChange={e => setCategory(e.target.value)}
          style={{ padding: '0.6rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--surface-border)', fontSize: '0.88rem' }}
        >
          <option value="">All Categories</option>
          <option value="AgriTech">AgriTech</option>
          <option value="FinTech">FinTech</option>
          <option value="CleanTech">CleanTech</option>
          <option value="EdTech">EdTech</option>
        </select>

        <select
          value={stage}
          onChange={e => setStage(e.target.value)}
          style={{ padding: '0.6rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--surface-border)', fontSize: '0.88rem' }}
        >
          <option value="">All Stages</option>
          <option value="idea">Idea Stage</option>
          <option value="MVP">MVP Stage</option>
          <option value="growth">Growth Stage</option>
          <option value="scale">Scale Stage</option>
        </select>
      </div>

      {/* Business Cards Grid */}
      <div className="grid-3">
        {filtered.map(b => (
          <BusinessCard
            key={b.id}
            business={b}
            onExpressInterest={() => alert(`Interest expressed in ${b.title}! Deal Room created.`)}
            onCompare={handleCompareToggle}
            isCompared={comparedItems.some(item => item.id === b.id)}
          />
        ))}
      </div>

      <ComparisonModal
        items={comparedItems}
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        onRemove={id => setComparedItems(comparedItems.filter(i => i.id !== id))}
      />
    </div>
  );
};
