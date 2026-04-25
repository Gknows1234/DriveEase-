import { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Car } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { vehicleAPI } from '../services/api';
import { botReply, ChatMessage, ChatbotState } from '../services/chatbot.service';
import { useNavigate } from 'react-router-dom';

const INITIAL_MSG: ChatMessage = {
  from: 'bot',
  text: "Namaste 🙏 I'm the DriveEase AI assistant! Tell me what you're looking for — city, budget, trip type, or number of passengers — and I'll find the perfect car for you!"
};

export default function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MSG]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [botState, setBotState] = useState<ChatbotState>({ stage: 'greeting' });
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    vehicleAPI.getVehicles({ limit: 100 }).then(res => {
      setVehicles(res.data.data.vehicles || []);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const send = async () => {
    const text = input.trim();
    if (!text) return;
    setInput('');
    setMessages(prev => [...prev, { from: 'user', text }]);
    setTyping(true);

    await new Promise(r => setTimeout(r, 700));
    const { message, newState } = botReply(text, botState, vehicles);
    setBotState(newState);
    setTyping(false);
    setMessages(prev => [...prev, message]);
  };

  return (
    <div style={{ position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 9999 }}>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            style={{
              position: 'absolute', bottom: '70px', right: 0,
              width: '360px', maxHeight: '520px',
              background: '#0f172a',
              border: '1px solid #1e293b',
              borderRadius: '20px',
              boxShadow: '0 25px 50px rgba(0,0,0,0.6)',
              display: 'flex', flexDirection: 'column', overflow: 'hidden'
            }}
          >
            {/* Header */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: '0.75rem',
              padding: '1rem 1.25rem',
              background: 'linear-gradient(135deg, #f97316, #ea580c)',
            }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Car size={18} color="white" />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, color: '#fff', fontSize: '0.9rem' }}>DriveEase AI</div>
                <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.75)' }}>Find your perfect car</div>
              </div>
              <button onClick={() => setOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.8)', padding: 4 }}>
                <X size={18} />
              </button>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {messages.map((msg, i) => (
                <div key={i}>
                  <div style={{
                    display: 'flex', justifyContent: msg.from === 'user' ? 'flex-end' : 'flex-start',
                    marginBottom: msg.vehicles ? '0.5rem' : 0
                  }}>
                    <div style={{
                      maxWidth: '80%', padding: '0.6rem 0.9rem',
                      borderRadius: msg.from === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                      background: msg.from === 'user' ? '#f97316' : '#1e293b',
                      color: msg.from === 'user' ? '#fff' : '#e2e8f0',
                      fontSize: '0.83rem', lineHeight: 1.5
                    }}>
                      {msg.text}
                    </div>
                  </div>

                  {/* Vehicle results */}
                  {msg.vehicles && msg.vehicles.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.25rem' }}>
                      {msg.vehicles.map((v: any) => (
                        <div
                          key={v._id}
                          onClick={() => { navigate(`/vehicles/${v._id}`); setOpen(false); }}
                          style={{
                            background: '#1e293b', borderRadius: 12,
                            padding: '0.75rem', cursor: 'pointer',
                            border: '1px solid #334155',
                            transition: 'border-color 0.2s',
                            display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                          }}
                          onMouseEnter={e => (e.currentTarget.style.borderColor = '#f97316')}
                          onMouseLeave={e => (e.currentTarget.style.borderColor = '#334155')}
                        >
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#f1f5f9' }}>{v.make} {v.model}</div>
                            <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: 2 }}>
                              {v.type} · {v.seats} seats · {v.fuelType} · {v.branchId?.city}
                            </div>
                          </div>
                          <div style={{ textAlign: 'right' }}>
                            <div style={{ fontWeight: 700, color: '#f97316', fontSize: '0.9rem' }}>₹{v.pricePerDay}/day</div>
                            <div style={{ fontSize: '0.65rem', color: '#475569' }}>+18% GST</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {typing && (
                <div style={{ display: 'flex', gap: 4, padding: '0.6rem 0.9rem', background: '#1e293b', borderRadius: '16px 16px 16px 4px', width: 'fit-content' }}>
                  {[0, 1, 2].map(i => (
                    <div key={i} style={{ width: 7, height: 7, borderRadius: '50%', background: '#f97316', animation: `bounce 1.2s ${i * 0.2}s infinite` }} />
                  ))}
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div style={{ padding: '0.75rem 1rem', borderTop: '1px solid #1e293b', display: 'flex', gap: '0.5rem' }}>
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && send()}
                placeholder="e.g. 7-seater SUV in Mumbai..."
                style={{
                  flex: 1, background: '#1e293b', border: '1px solid #334155',
                  borderRadius: 10, padding: '0.5rem 0.75rem',
                  color: '#f1f5f9', fontSize: '0.83rem', outline: 'none'
                }}
              />
              <button onClick={send} style={{
                background: '#f97316', border: 'none', borderRadius: 10,
                padding: '0.5rem 0.75rem', cursor: 'pointer', color: 'white',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <Send size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen(o => !o)}
        style={{
          width: 56, height: 56, borderRadius: '50%',
          background: open ? '#334155' : 'linear-gradient(135deg, #f97316, #ea580c)',
          border: 'none', cursor: 'pointer', color: 'white',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 8px 25px rgba(249,115,22,0.4)'
        }}
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
      </motion.button>

      <style>{`
        @keyframes bounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-6px); }
        }
      `}</style>
    </div>
  );
}
