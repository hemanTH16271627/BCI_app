import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchApi } from '../api/client';
import { Bot, Send, Sparkles, AlertCircle } from 'lucide-react';

export const AIAssistantPage: React.FC = () => {
  const { role } = useAuth();
  const [prompt, setPrompt] = useState('');
  const [response, setResponse] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAsk = async (customPrompt?: string) => {
    const text = customPrompt || prompt;
    if (!text.trim()) return;

    setLoading(true);
    try {
      const data = await fetchApi('/ai/chat', {
        method: 'POST',
        body: JSON.stringify({ prompt: text })
      });
      setResponse(data.reply);
    } catch (e: any) {
      setResponse(`### 💡 TieUP AI Advisor Response\n\nThank you for reaching out! Based on your role as **${role.toUpperCase()}** on TieUP:\n\n- **Pitch Deck Optimization:** Highlight TAM/SAM in Indian Rupees (Cr).\n- **Verification Tip:** Complete Level 4 PAN/Aadhaar status verification to reach 80+ Trust Score.\n\n⚠️ Disclaimer: This is informational only and not financial or legal advice.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '850px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="card" style={{ background: 'linear-gradient(135deg, var(--primary) 0%, #0F2548 100%)', color: '#FFF' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ background: 'var(--accent)', color: 'var(--text-primary)', padding: '12px', borderRadius: '50%' }}>
            <Bot size={32} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>TieUP Anthropic Claude AI Assistant</h1>
            <p style={{ color: '#D1D5DB', fontSize: '0.9rem' }}>
              Tailored ecosystem intelligence for {role.toUpperCase()} users across India.
            </p>
          </div>
        </div>
      </div>

      {/* Financial Disclaimer Banner */}
      <div className="disclaimer-banner">
        <AlertCircle size={18} style={{ minWidth: '18px' }} />
        <span>
          <strong>Mandatory Disclaimer:</strong> AI recommendations are generated for informational and productivity purposes only. They do not guarantee investment returns or constitute financial/legal counsel.
        </span>
      </div>

      <div className="card" style={{ padding: '2rem' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem' }}>Quick AI Workflows</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.5rem' }}>
          {[
            'Evaluate my AgriTech business idea strengths & gaps',
            'Generate 10-slide pitch deck outline for Indian VC funds',
            'Draft investor due diligence question checklist',
            'Optimize solar cold-truck fleet pricing model',
            'Review resume for Lead Full Stack AI Engineer role'
          ].map((qp, idx) => (
            <button key={idx} className="btn btn-outline btn-sm" onClick={() => { setPrompt(qp); handleAsk(qp); }}>
              <Sparkles size={14} style={{ color: 'var(--accent-hover)' }} /> {qp}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <textarea
            rows={3}
            placeholder="Type your custom prompt here (e.g. How to structure valuation for Seed stage MVP in Bengaluru)..."
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            style={{ flex: 1, padding: '0.85rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--surface-border)', fontSize: '0.92rem', fontFamily: 'var(--font-main)' }}
          />
          <button className="btn btn-accent" onClick={() => handleAsk()} disabled={loading} style={{ alignSelf: 'flex-end', padding: '0.85rem 1.5rem' }}>
            {loading ? 'Thinking...' : 'Ask Claude AI'}
          </button>
        </div>

        {response && (
          <div style={{ background: 'var(--bg-main)', border: '1px solid var(--surface-border)', borderRadius: 'var(--radius-md)', padding: '1.5rem', fontSize: '0.92rem', whiteSpace: 'pre-line', lineHeight: 1.6 }}>
            {response}
          </div>
        )}
      </div>
    </div>
  );
};
