import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchApi } from '../api/client';
import { Bot, Send, Sparkles, AlertCircle, Trash2 } from 'lucide-react';

interface ChatMessage {
  sender: 'user' | 'ai';
  text: string;
}

export const AIAssistantPage: React.FC = () => {
  const { role, profile } = useAuth();
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleAsk = async (customPrompt?: string) => {
    const text = (customPrompt ?? prompt).trim();
    if (!text || loading) return;

    const updated = [...messages, { sender: 'user' as const, text }];
    setMessages(updated);
    if (!customPrompt) setPrompt('');
    setError(null);
    setLoading(true);

    try {
      const data = await fetchApi('/ai/chat', {
        method: 'POST',
        body: JSON.stringify({ prompt: text, history: updated })
      });
      setMessages([...updated, { sender: 'ai', text: data.reply }]);
    } catch (e: any) {
      setError(e?.message || 'Unable to reach AI ASSISTANT. Please verify the backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '880px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="card" style={{ background: 'linear-gradient(135deg, var(--primary) 0%, #0F2548 100%)', color: '#FFF' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ background: 'var(--accent)', color: 'var(--text-primary)', padding: '12px', borderRadius: '50%' }}>
              <Bot size={32} />
            </div>
            <div>
              <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>TieUP AI ASSISTANT</h1>
              <p style={{ color: '#D1D5DB', fontSize: '0.9rem' }}>
                Ecosystem intelligence for {profile?.name || 'Member'} ({role.toUpperCase()})
              </p>
            </div>
          </div>
          {messages.length > 0 && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setMessages([]);
                setError(null);
              }}
              style={{ color: '#FFF', borderColor: 'rgba(255,255,255,0.35)', background: 'rgba(255,255,255,0.1)' }}
            >
              <Trash2 size={14} /> Clear Chat
            </button>
          )}
        </div>
      </div>

      {/* Financial Disclaimer Banner */}
      <div className="disclaimer-banner">
        <AlertCircle size={18} style={{ minWidth: '18px' }} />
        <span>
          <strong>Mandatory Disclaimer:</strong> AI recommendations are generated for informational and productivity purposes only. They do not guarantee investment returns or constitute financial/legal counsel.
        </span>
      </div>

      <div className="card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.75rem' }}>Quick AI Workflows</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {[
              'How do I raise seed funding for KrishiVeda AI?',
              'Evaluate my AgriTech business idea strengths & gaps',
              'Generate 10-slide pitch deck outline for Indian VC funds',
              'Draft investor due diligence question checklist',
              'Create a 90-day execution & milestone plan',
              'How can I increase my Trust Score above 85?'
            ].map((qp, idx) => (
              <button
                key={idx}
                type="button"
                className="btn btn-outline btn-sm"
                disabled={loading}
                onClick={() => handleAsk(qp)}
              >
                <Sparkles size={14} style={{ color: 'var(--accent-hover)' }} /> {qp}
              </button>
            ))}
          </div>
        </div>

        {messages.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', maxHeight: '440px', overflowY: 'auto', padding: '1rem', background: 'var(--bg-main)', borderRadius: 'var(--radius-md)', border: '1px solid var(--surface-border)' }}>
            {messages.map((m, idx) => (
              <div
                key={idx}
                style={{
                  alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: m.sender === 'user' ? '78%' : '92%',
                  background: m.sender === 'user' ? 'var(--primary)' : 'var(--surface)',
                  color: m.sender === 'user' ? '#FFF' : 'var(--text-primary)',
                  border: m.sender === 'user' ? 'none' : '1px solid var(--surface-border)',
                  padding: '0.9rem 1.15rem',
                  borderRadius: m.sender === 'user' ? '14px 14px 2px 14px' : '14px 14px 14px 2px',
                  fontSize: '0.91rem',
                  whiteSpace: 'pre-line',
                  lineHeight: 1.6
                }}
              >
                {m.text}
              </div>
            ))}
            {loading && (
              <div style={{ alignSelf: 'flex-start', padding: '0.75rem 1rem', background: 'var(--surface)', borderRadius: '12px', border: '1px solid var(--surface-border)', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                AI ASSISTANT is thinking...
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}

        {error && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#FEF2F2', color: '#B91C1C', border: '1px solid #FECACA', borderRadius: 'var(--radius-md)', padding: '0.75rem 1rem', fontSize: '0.88rem' }}>
            <AlertCircle size={17} />
            <span>{error}</span>
          </div>
        )}

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-end' }}>
          <textarea
            rows={3}
            placeholder="Ask anything about funding, valuation, pitch decks, resources, hiring, or Trust Score... (Press Enter to send)"
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleAsk();
              }
            }}
            style={{ flex: 1, padding: '0.85rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--surface-border)', fontSize: '0.92rem', fontFamily: 'var(--font-main)' }}
          />
          <button
            type="button"
            className="btn btn-accent"
            onClick={() => handleAsk()}
            disabled={loading || !prompt.trim()}
            style={{ padding: '0.85rem 1.4rem', opacity: loading || !prompt.trim() ? 0.65 : 1 }}
          >
            <Send size={16} /> {loading ? 'Thinking...' : 'Ask AI ASSISTANT'}
          </button>
        </div>
      </div>
    </div>
  );
};
