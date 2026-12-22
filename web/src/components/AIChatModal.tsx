import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchApi } from '../api/client';
import { Bot, Send, X, Sparkles } from 'lucide-react';

interface AIChatModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AIChatModal: React.FC<AIChatModalProps> = ({ isOpen, onClose }) => {
  const { role } = useAuth();
  const [messages, setMessages] = useState<{ sender: 'user' | 'ai'; text: string }[]>([
    {
      sender: 'ai',
      text: `Hello! I am your TieUP AI ASSISTANT. How can I assist you in your role as **${role.toUpperCase()}** today?\n\n⚠️ Disclaimer: This is informational only and not financial or legal advice.`
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading, isOpen]);

  if (!isOpen) return null;

  const handleSend = async (customPrompt?: string) => {
    const textToSend = (customPrompt ?? input).trim();
    if (!textToSend || loading) return;

    const newMsgs = [...messages, { sender: 'user' as const, text: textToSend }];
    setMessages(newMsgs);
    if (!customPrompt) setInput('');
    setLoading(true);

    try {
      const data = await fetchApi('/ai/chat', {
        method: 'POST',
        body: JSON.stringify({ prompt: textToSend, history: newMsgs })
      });
      setMessages([...newMsgs, { sender: 'ai', text: data.reply }]);
    } catch (err: any) {
      setMessages([
        ...newMsgs,
        {
          sender: 'ai',
          text: `⚠️ Unable to reach AI ASSISTANT (${err?.message || 'network error'}). Please try again.`
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const rolePrompts: Record<string, string[]> = {
    entrepreneur: ['Evaluate my business idea', 'Generate 10-slide Pitch Deck Outline', 'How do I raise seed funding?'],
    investor: ['Analyze AgriTech deal risks', 'Due diligence question generator', 'Valuation benchmarks'],
    resource_provider: ['Optimize my logistics pricing', 'Demand forecast for trucks'],
    job_seeker: ['Resume improvement tips', 'Interview prep for AI/IoT developer']
  };

  const quickPrompts = rolePrompts[role] || ['Evaluate my profile', 'Explain Trust Score tiers'];

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" style={{ maxWidth: '540px', height: '620px', display: 'flex', flexDirection: 'column', padding: '1.25rem' }} onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--surface-border)', paddingBottom: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ background: 'var(--primary-light)', padding: '6px', borderRadius: '50%', color: 'var(--primary)' }}>
              <Bot size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>TieUP AI ASSISTANT</h3>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Role Context: {role.toUpperCase()}</span>
            </div>
          </div>
          <button type="button" style={{ background: 'none', border: 'none', cursor: 'pointer' }} onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* Quick Prompts */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', padding: '0.75rem 0' }}>
          {quickPrompts.map((qp, idx) => (
            <button
              key={idx}
              type="button"
              disabled={loading}
              className="btn btn-outline btn-sm"
              style={{ fontSize: '0.75rem', padding: '3px 8px' }}
              onClick={() => handleSend(qp)}
            >
              <Sparkles size={12} /> {qp}
            </button>
          ))}
        </div>

        {/* Message Thread */}
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '0.5rem 0' }}>
          {messages.map((m, idx) => (
            <div
              key={idx}
              style={{
                alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '88%',
                background: m.sender === 'user' ? 'var(--primary)' : 'var(--bg-main)',
                color: m.sender === 'user' ? '#FFF' : 'var(--text-primary)',
                padding: '0.75rem 1rem',
                borderRadius: m.sender === 'user' ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                fontSize: '0.88rem',
                whiteSpace: 'pre-line',
                lineHeight: 1.5
              }}
            >
              {m.text}
            </div>
          ))}
          {loading && (
            <div style={{ alignSelf: 'flex-start', background: 'var(--bg-main)', padding: '0.5rem 1rem', borderRadius: '12px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              AI ASSISTANT is analyzing ecosystem data...
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input Bar */}
        <div style={{ display: 'flex', gap: '0.5rem', borderTop: '1px solid var(--surface-border)', paddingTop: '0.75rem' }}>
          <input
            type="text"
            placeholder="Ask AI about pitch, funding, valuation, matching..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            style={{
              flex: 1,
              padding: '0.65rem',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--surface-border)',
              fontSize: '0.9rem'
            }}
          />
          <button
            type="button"
            className="btn btn-primary"
            disabled={loading || !input.trim()}
            onClick={() => handleSend()}
            style={{ padding: '0.65rem 1rem', opacity: loading || !input.trim() ? 0.65 : 1 }}
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
