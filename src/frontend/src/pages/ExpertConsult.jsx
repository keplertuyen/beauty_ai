import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Bot, User, ShoppingBag, MessageCircle, Sparkles, UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useApp } from '../context/AppContext';
import { chatWithBot, getFAQ } from '../services/api';
import { getProductImage, DEFAULT_PRODUCT_IMAGE } from '../utils/productImages';
import SkinIdQuickModal from '../components/SkinIdQuickModal';
import './ExpertConsult.css';

/* parse **bold** → <strong> */
function renderMarkdown(text) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

/* render message text with line-breaks */
function MessageText({ text }) {
  return (
    <span className="ec-msg-text">
      {text.split('\n').map((line, i, arr) => (
        <React.Fragment key={i}>
          {renderMarkdown(line)}
          {i < arr.length - 1 && <br />}
        </React.Fragment>
      ))}
    </span>
  );
}

/* ── Typing indicator ── */
function TypingIndicator() {
  return (
    <div className="ec-msg-row ec-msg-row--bot">
      <div className="ec-avatar"><Bot size={18} /></div>
      <div className="ec-bubble ec-bubble--bot ec-typing">
        <span className="ec-dot" />
        <span className="ec-dot" />
        <span className="ec-dot" />
      </div>
    </div>
  );
}

/* ── Single chat message ── */
function ChatMessage({ msg }) {
  const isBot = msg.role === 'bot';

  if (msg.isPathology) {
    return (
      <div className="ec-msg-row ec-msg-row--bot animate-fadeIn">
        <div className="ec-avatar" style={{ background: '#DC2626', color: '#FFF' }}>🚨</div>
        <div className="ec-bubble ec-bubble--pathology" style={{
          background: '#FFF5F5',
          border: '1.5px solid #FEB2B2',
          borderRadius: '18px',
          borderTopLeftRadius: '4px',
          padding: '18px 22px',
          color: '#9B2C2C',
          maxWidth: '85%'
        }}>
          <div style={{ fontWeight: 800, fontSize: '1.05rem', color: '#C53030', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>⚠️</span> COMPLEX DERMATOLOGICAL SYMPTOMS DETECTED
          </div>
          <div style={{ color: '#4A5568', lineHeight: '1.6', fontSize: '0.95rem', marginBottom: '12px' }}>
            <MessageText text={msg.text} />
          </div>
          {msg.suggestedAction && (
            <div style={{ background: '#FFF', padding: '12px 16px', borderRadius: '10px', border: '1px solid #FEB2B2', marginBottom: '14px', fontSize: '0.9rem', color: '#2D3748' }}>
              <strong>Urgent Safety Guidance:</strong> {msg.suggestedAction}
            </div>
          )}
          <a
            href={msg.zaloDeepLink || 'https://zalo.me/0944889901'}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              background: '#0068FF',
              color: '#FFF',
              padding: '10px 20px',
              borderRadius: '10px',
              fontWeight: 700,
              textDecoration: 'none',
              boxShadow: '0 4px 12px rgba(0, 104, 255, 0.25)'
            }}
          >
            <MessageCircle size={16} /> Connect with Dermatology Specialist (0944 889 901)
          </a>
          <div style={{ fontSize: '0.75rem', color: '#718096', marginTop: '8px' }}>
            Board-certified specialists online 8:00 AM – 10:00 PM daily • Strictly confidential
          </div>
        </div>
      </div>
    );
  }

  const { addItemToCart } = useApp();

  return (
    <div className={`ec-msg-row ${isBot ? 'ec-msg-row--bot' : 'ec-msg-row--user'} animate-fadeIn`}>
      {isBot && <div className="ec-avatar"><Bot size={18} /></div>}
      <div className={`ec-bubble ${isBot ? 'ec-bubble--bot' : 'ec-bubble--user'}`}>
        <MessageText text={msg.text} />
        {msg.recommendedProducts && msg.recommendedProducts.length > 0 && (
          <div className="ec-recommended-grid" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
            gap: '10px',
            marginTop: '12px',
            width: '100%'
          }}>
            {msg.recommendedProducts.map(p => (
              <div key={p.id} style={{
                background: '#FFF',
                border: '1px solid rgba(74, 55, 40, 0.12)',
                borderRadius: '10px',
                padding: '10px',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px'
              }}>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <img
                    src={getProductImage(p)}
                    alt={p.name}
                    style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '6px', background: '#F9F6F0' }}
                    onError={(e) => { e.currentTarget.src = DEFAULT_PRODUCT_IMAGE; }}
                  />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: '0.72rem', color: '#888', fontWeight: 600 }}>{p.brandName}</div>
                    <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#2D2520', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--accent)', fontWeight: 700 }}>${p.priceUsd?.toFixed(2)}</div>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{ fontSize: '0.76rem', padding: '4px 8px', width: '100%', borderRadius: '6px' }}
                  onClick={() => {
                    addItemToCart(p, 1);
                    toast.success(`Added ${p.name} to cart`);
                  }}
                >
                  <ShoppingBag size={12} style={{ marginRight: '4px', verticalAlign: 'middle' }} /> Add to Cart
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
      {!isBot && <div className="ec-avatar ec-avatar--user"><User size={18} /></div>}
    </div>
  );
}

/* ── Chat tab component ── */
function ChatTab({ user }) {
  const { t } = useApp();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesContainerRef = useRef(null);
  const inputRef = useRef(null);

  /* Initialize welcome message in correct language on mount or language change */
  useEffect(() => {
    setMessages([
      {
        id: 'welcome',
        role: 'bot',
        text: t('consult_welcome'),
        ts: Date.now(),
      }
    ]);
  }, [t]);

  const QUICK_REPLIES = [
    { label: t('skin_type_oily'), text: t('consult_quick_oily') },
    { label: t('skin_type_dry'), text: t('consult_quick_dry') },
    { label: t('quiz_concern_acne', 'Trị mụn'), text: t('consult_quick_acne') },
    { label: t('quiz_concern_aging', 'Lão hóa'), text: t('consult_quick_aging') },
    { label: 'Routine', text: t('consult_quick_routine') },
    { label: 'Irritation / Dermatology Case (Zalo)', text: 'My skin has severe redness and irritation after using a steroid cream' },
  ];

  /* Auto-scroll ONLY inside the chat container when new messages arrive.
     Never scroll the whole browser window on page load. */
  useEffect(() => {
    if (messages.length > 1 && messagesContainerRef.current) {
      messagesContainerRef.current.scrollTo({
        top: messagesContainerRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages, isTyping]);

  const sendMessage = useCallback(async (text) => {
    const trimmed = text.trim();
    if (!trimmed || isTyping) return;

    const userMsg = { id: Date.now(), role: 'user', text: trimmed, ts: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const userId = user?.user_id || 'guest';
      const res = await chatWithBot({ message: trimmed, user_id: userId });
      const botText = res.data?.reply || res.data?.bot_response || res.data?.message || t('consult_error_reply');
      const recs = res.data?.recommendedProducts || res.data?.recommended_products || [];
      const botMsg = {
        id: Date.now() + 1,
        role: 'bot',
        text: botText,
        recommendedProducts: recs,
        isPathology: res.data?.is_pathology,
        zaloDeepLink: res.data?.zalo_deep_link,
        suggestedAction: res.data?.suggested_action,
        ts: Date.now()
      };
      setMessages(prev => [...prev, botMsg]);
    } catch {
      const errMsg = {
        id: Date.now() + 1,
        role: 'bot',
        text: t('consult_error_conn'),
        ts: Date.now(),
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setIsTyping(false);
      inputRef.current?.focus();
    }
  }, [isTyping, user, t]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <div className="ec-chat-wrapper">
      {/* Message history */}
      <div
        ref={messagesContainerRef}
        className="ec-messages"
        role="log"
        aria-live="polite"
        aria-label="Chat messages"
      >
        {messages.map(msg => (
          <ChatMessage key={msg.id} msg={msg} />
        ))}
        {isTyping && <TypingIndicator />}
      </div>

      {/* Quick replies */}
      <div className="ec-quick-replies" aria-label="Quick reply suggestions">
        {QUICK_REPLIES.map(qr => (
          <button
            key={qr.label}
            className="ec-quick-btn"
            onClick={() => sendMessage(qr.text)}
            disabled={isTyping}
            aria-label={`Quick reply: ${qr.label}`}
          >
            {qr.label}
          </button>
        ))}
      </div>

      {/* Input bar */}
      <form
        className="ec-input-bar"
        onSubmit={(e) => { e.preventDefault(); sendMessage(input); }}
        aria-label="Message input"
      >
        <input
          ref={inputRef}
          className="ec-input"
          type="text"
          placeholder={t('consult_placeholder')}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isTyping}
          aria-label="Type your message"
          autoComplete="off"
        />
        <button
          type="submit"
          className="ec-send-btn btn btn-primary"
          disabled={isTyping || !input.trim()}
          aria-label="Send message"
        >
          <span className="ec-send-icon"></span>
          <span>{t('consult_send')}</span>
        </button>
      </form>
    </div>
  );
}

/* ── FAQ accordion item ── */
function FAQItem({ item, index }) {
  const [open, setOpen] = useState(false);
  const answerId = `faq-answer-${index}`;
  const btnId = `faq-btn-${index}`;

  return (
    <div className={`ec-faq-item ${open ? 'ec-faq-item--open' : ''}`}>
      <button
        id={btnId}
        className="ec-faq-question"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        aria-controls={answerId}
      >
        <span className="ec-faq-icon">
          {open ? '−' : '+'}
        </span>
        <span className="ec-faq-q-text">{item.question}</span>
        <span className="ec-faq-chevron" aria-hidden="true">
          {open ? '▲' : '▼'}
        </span>
      </button>
      <div
        id={answerId}
        role="region"
        aria-labelledby={btnId}
        className="ec-faq-answer-wrapper"
      >
        <div className="ec-faq-answer">
          <MessageText text={item.answer} />
        </div>
      </div>
    </div>
  );
}

/* ── FAQ tab component ── */
function FAQTab() {
  const { t } = useApp();
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getFAQ()
      .then(res => {
        if (!cancelled) setFaqs(res.data?.faqs || res.data || []);
      })
      .catch(() => {
        if (!cancelled) setError(t('consult_faq_error'));
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [t]);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner" />
        <span>{t('consult_faq_loading')}</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">⚠️</div>
        <h3>{error}</h3>
        <p>{t('consult_faq_error_desc')}</p>
      </div>
    );
  }

  if (faqs.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">💬</div>
        <h3>{t('consult_faq_empty')}</h3>
        <p>{t('consult_faq_empty_desc')}</p>
      </div>
    );
  }

  return (
    <div className="ec-faq-list" role="list">
      {faqs.map((item, idx) => (
        <FAQItem key={item.id ?? idx} item={item} index={idx} />
      ))}
    </div>
  );
}

/* ── ExpertConsult page root ── */
export default function ExpertConsult() {
  const { user, authLoading, setAuthModalOpen, t } = useApp();
  const [activeTab, setActiveTab] = useState('chat');
  const [skinIdModalOpen, setSkinIdModalOpen] = useState(false);

  const skinTypeLabel = user?.skinProfile?.skinType || user?.skinProfile?.skin_type || null;
  const allergyList = (user?.skinProfile?.allergies || [])
    .map((a) => (typeof a === 'string' ? a : a.ingredientName || a.ingredient_name))
    .filter(Boolean);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  return (
    <div className="ec-page">
      {/* Hero header */}
      <div className="ec-hero">
        <div className="container">
          <div className="ec-hero-inner">
            <div className="ec-hero-badge badge badge-primary">AI Powered</div>
            <h1 className="ec-hero-title display-font">
              {t('nav_consult')}
            </h1>
            <p className="ec-hero-sub">
              {t('home_expert_desc')}
            </p>
          </div>
        </div>
      </div>

      <div className="container ec-container">
        {/* Tab switcher */}
        <div className="ec-tab-bar" role="tablist" aria-label="Consultation tabs">
          <div className="tabs">
            <button
              role="tab"
              id="tab-chat"
              aria-selected={activeTab === 'chat'}
              aria-controls="panel-chat"
              className={`tab-btn ${activeTab === 'chat' ? 'active' : ''}`}
              onClick={() => setActiveTab('chat')}
            >
              💬 {t('consult_chat_tab')}
            </button>
            <button
              role="tab"
              id="tab-faq"
              aria-selected={activeTab === 'faq'}
              aria-controls="panel-faq"
              className={`tab-btn ${activeTab === 'faq' ? 'active' : ''}`}
              onClick={() => setActiveTab('faq')}
            >
              ❓ FAQ
            </button>
          </div>
        </div>

        {/* Tab panels */}
        <div
          id="panel-chat"
          role="tabpanel"
          aria-labelledby="tab-chat"
          hidden={activeTab !== 'chat'}
          className="ec-panel"
        >
          {!authLoading && !user ? (
            <div style={{ position: 'relative', minHeight: '320px', marginBottom: '48px' }}>
              <div
                aria-hidden="true"
                style={{
                  filter: 'blur(7px)',
                  WebkitFilter: 'blur(7px)',
                  opacity: 0.55,
                  pointerEvents: 'none',
                  userSelect: 'none',
                  minHeight: '280px',
                }}
              >
                <div className="ec-chat-card glass-card" style={{ padding: '28px', minHeight: '260px' }}>
                  <div style={{ fontWeight: 700, fontSize: '1.15rem', color: '#2C2018', marginBottom: '8px' }}>
                    Angela AI · Personalized Skincare Advisor
                  </div>
                  <p style={{ margin: 0, color: '#5A4A40' }}>
                    Personalized routine guidance and in-stock product recommendations matched to your Skin Type, Concerns, and Allergy Blacklist.
                  </p>
                </div>
              </div>

              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'center',
                  padding: '8px 20px 24px',
                  zIndex: 10,
                }}
              >
                <div
                  className="glass-card animate-fadeIn"
                  style={{
                    maxWidth: '540px',
                    width: '100%',
                    padding: '36px 32px',
                    textAlign: 'center',
                    borderRadius: '20px',
                    border: '1px solid rgba(196, 139, 113, 0.35)',
                    background: 'rgba(255, 255, 255, 0.96)',
                    backdropFilter: 'blur(16px)',
                    boxShadow: '0 24px 60px rgba(44, 32, 24, 0.14)',
                  }}
                >
                  <div
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: '50%',
                      background: 'rgba(196, 139, 113, 0.14)',
                      color: '#8B5A3C',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: '16px',
                    }}
                  >
                    <Sparkles size={24} />
                  </div>
                  <h2 style={{ margin: '0 0 10px', fontSize: '1.35rem', color: '#2C2018' }}>
                    Personal Skin ID AI Consultation
                  </h2>
                  <p style={{ margin: '0 0 24px', color: '#5A4A40', fontSize: '0.95rem', lineHeight: 1.55 }}>
                    Sign in to chat with <strong>Angela AI</strong> and get recommendations tailored to your personal{' '}
                    <strong>Skin Type</strong> and <strong>Allergy Blacklist</strong>.
                  </p>
                  <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => setAuthModalOpen(true)}
                      style={{ padding: '11px 24px', borderRadius: '999px' }}
                    >
                      Sign In to Unlock AI Chat
                    </button>
                    <Link
                      to="/products"
                      className="btn btn-secondary"
                      style={{ padding: '11px 22px', borderRadius: '999px', textDecoration: 'none' }}
                    >
                      Back to Catalog
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <>
              {user && (
                <div
                  className="glass-card"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '12px',
                    padding: '12px 18px',
                    marginBottom: '16px',
                    borderRadius: '14px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', fontSize: '0.88rem' }}>
                    <UserCheck size={16} color="#2E7D5B" />
                    <strong>Active Skin ID:</strong>
                    <span
                      style={{
                        background: 'rgba(46, 125, 91, 0.12)',
                        color: '#2E7D5B',
                        padding: '3px 10px',
                        borderRadius: '999px',
                        fontWeight: 600,
                      }}
                    >
                      {skinTypeLabel ? `${skinTypeLabel} Skin` : 'Not Configured Yet'}
                    </span>
                    <span style={{ color: '#6B5B50' }}>
                      · Allergy Blacklist:{' '}
                      <strong>{allergyList.length > 0 ? allergyList.join(', ') : 'None declared'}</strong>
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setSkinIdModalOpen(true)}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', borderRadius: '999px' }}
                  >
                    <Sparkles size={13} />
                    <span>{skinTypeLabel ? 'Edit Skin ID & Allergies' : 'Complete Skin ID (30s)'}</span>
                  </button>
                </div>
              )}

              <div className="ec-chat-card glass-card">
                {/* Unified Chat Header: Angela AI + Direct Dermatology Specialist Zalo */}
                <div
                  className="ec-chat-header"
                  style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div className="ec-bot-avatar"><Bot size={22} /></div>
                    <div className="ec-chat-header-info">
                      <h3 className="ec-chat-title">Angela AI</h3>
                      <span className="ec-chat-status">
                        <span className="ec-status-dot" aria-hidden="true" />
                        Online · Personalized Skincare Advisor
                      </span>
                    </div>
                  </div>
                  <a
                    href="https://zalo.me/0944889901"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      background: '#0068FF',
                      color: '#FFF',
                      padding: '8px 16px',
                      borderRadius: '999px',
                      fontSize: '0.82rem',
                      fontWeight: 700,
                      textDecoration: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      boxShadow: '0 4px 12px rgba(0, 104, 255, 0.2)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <MessageCircle size={15} />
                    <span>Dermatology Specialist · 0944 889 901</span>
                  </a>
                </div>
                <ChatTab user={user} />
              </div>
            </>
          )}
        </div>

        <SkinIdQuickModal
          isOpen={skinIdModalOpen}
          onClose={() => setSkinIdModalOpen(false)}
        />

        <div
          id="panel-faq"
          role="tabpanel"
          aria-labelledby="tab-faq"
          hidden={activeTab !== 'faq'}
          className="ec-panel"
        >
          <div className="ec-faq-header">
            <h2 className="ec-faq-title">{t('sc_faq_title')}</h2>
            <p className="ec-faq-subtitle">
              {t('consult_faq_empty_desc')}
            </p>
          </div>
          <FAQTab />
        </div>
      </div>
    </div>
  );
}
