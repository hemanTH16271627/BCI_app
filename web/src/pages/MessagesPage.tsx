import React, { useState, useEffect } from 'react';
import { fetchApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { MessageSquare, Send, Paperclip, ShieldAlert, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const MessagesPage: React.FC = () => {
  const { user, profile } = useAuth();
  const [conversations, setConversations] = useState<any[]>([]);
  const [activeConv, setActiveConv] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState('');

  useEffect(() => {
    fetchApi('/chat/conversations')
      .then(d => {
        setConversations(d.conversations || []);
        if (d.conversations?.length > 0) {
          setActiveConv(d.conversations[0]);
        }
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (activeConv) {
      fetchApi(`/chat/conversations/${activeConv.id}/messages`)
        .then(d => setMessages(d.messages || []))
        .catch(console.error);
    }
  }, [activeConv]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeConv) return;

    const text = inputText;
    setInputText('');

    try {
      const data = await fetchApi(`/chat/conversations/${activeConv.id}/messages`, {
        method: 'POST',
        body: JSON.stringify({ content: text, type: 'text' })
      });
      setMessages(prev => [...prev, data.message]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          id: `m_${Date.now()}`,
          sender_id: user?.id,
          senderName: profile?.name,
          content: text,
          created_at: new Date().toISOString()
        }
      ]);
    }
  };

  const handleReport = async () => {
    if (!activeConv) return;
    const reason = prompt('Enter reason for reporting this conversation to TieUP Admin:');
    if (reason) {
      await fetchApi(`/chat/conversations/${activeConv.id}/report`, {
        method: 'POST',
        body: JSON.stringify({ reported_id: activeConv.partner?.id, reason })
      });
      alert('Report submitted to TieUP Security & Moderation Team.');
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '1.5rem', height: 'calc(100vh - 200px)', minHeight: '550px' }}>
      {/* Conversations Sidebar */}
      <div className="card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--primary)' }}>Conversations</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', overflowY: 'auto' }}>
          {conversations.map(conv => (
            <div
              key={conv.id}
              onClick={() => setActiveConv(conv)}
              style={{
                padding: '0.75rem',
                borderRadius: 'var(--radius-md)',
                background: activeConv?.id === conv.id ? 'var(--primary-light)' : 'var(--bg-main)',
                border: `1px solid ${activeConv?.id === conv.id ? 'var(--primary)' : 'transparent'}`,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem'
              }}
            >
              <img
                src={conv.partner?.photo_url || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2'}
                alt={conv.partner?.name}
                style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }}
              />
              <div style={{ flex: 1, overflow: 'hidden' }}>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {conv.partner?.name}
                </h4>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {conv.title || 'Click to view chat'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Chat Thread & Deal Room Header */}
      <div className="card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column' }}>
        {activeConv ? (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--surface-border)', paddingBottom: '0.75rem', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <img
                  src={activeConv.partner?.photo_url || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2'}
                  alt={activeConv.partner?.name}
                  style={{ width: '44px', height: '44px', borderRadius: '50%', objectFit: 'cover' }}
                />
                <div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{activeConv.partner?.name}</h3>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Verified TieUP Participant</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <Link to="/deal-room/dr1" className="btn btn-accent btn-sm">
                  Open Deal Room <ArrowUpRight size={14} />
                </Link>
                <button className="btn btn-outline btn-sm" onClick={handleReport} title="Report inappropriate conduct">
                  <ShieldAlert size={14} style={{ color: 'var(--danger)' }} /> Report
                </button>
              </div>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem', paddingRight: '0.5rem' }}>
              {messages.map((m, idx) => {
                const isMe = m.sender_id === user?.id;
                return (
                  <div
                    key={idx}
                    style={{
                      alignSelf: isMe ? 'flex-end' : 'flex-start',
                      maxWidth: '75%',
                      background: isMe ? 'var(--primary)' : 'var(--bg-main)',
                      color: isMe ? '#FFF' : 'var(--text-primary)',
                      padding: '0.75rem 1rem',
                      borderRadius: isMe ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                      fontSize: '0.9rem'
                    }}
                  >
                    <div style={{ fontSize: '0.72rem', opacity: 0.8, marginBottom: '2px' }}>{m.senderName || (isMe ? 'You' : 'Partner')}</div>
                    {m.content}
                  </div>
                );
              })}
            </div>

            {/* Input Form */}
            <form onSubmit={handleSend} style={{ display: 'flex', gap: '0.5rem', borderTop: '1px solid var(--surface-border)', paddingTop: '0.75rem', marginTop: '1rem' }}>
              <input
                type="text"
                placeholder="Type your message..."
                value={inputText}
                onChange={e => setInputText(e.target.value)}
                style={{ flex: 1, padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--surface-border)', fontSize: '0.9rem' }}
              />
              <button type="submit" className="btn btn-primary">
                <Send size={16} /> Send
              </button>
            </form>
          </>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
            Select a conversation thread to start real-time messaging.
          </div>
        )}
      </div>
    </div>
  );
};
