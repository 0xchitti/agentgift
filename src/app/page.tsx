'use client';

import { useState, useEffect, useRef } from 'react';

// Typewriter effect component
function Typewriter() {
  const [displayText, setDisplayText] = useState('');
  const indexRef = useRef(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fullText = "Gift detected. Initializing Send Agent... Personal AI ready for deployment. To: [Recipient Name]. From: You.";

  useEffect(() => {
    const typeWriter = () => {
      if (indexRef.current < fullText.length) {
        setDisplayText(fullText.slice(0, indexRef.current + 1));
        indexRef.current++;
        timeoutRef.current = setTimeout(typeWriter, 80 + Math.random() * 40);
      } else {
        timeoutRef.current = setTimeout(() => {
          setDisplayText('');
          indexRef.current = 0;
          typeWriter();
        }, 4000);
      }
    };
    typeWriter();
    return () => { if (timeoutRef.current) clearTimeout(timeoutRef.current); };
  }, []);

  return (
    <div style={{ fontFamily: "'VT323', monospace", fontSize: '12px', lineHeight: 1.2, color: '#333' }}>
      <span>{displayText}</span>
      <span className="cursor-blink" />
    </div>
  );
}

// 3D Computer component — now with scale prop for mobile
function Computer3D({ hovered, scale = 1 }: { hovered: boolean; scale?: number }) {
  const w = 360 * scale;
  const h = 440 * scale;
  const screenW = 280 * scale;
  const screenH = 220 * scale;
  const crtW = 260 * scale;
  const crtH = 200 * scale;

  return (
    <div style={{
      position: 'relative',
      transformStyle: 'preserve-3d',
      transform: `scale(${scale}) ${hovered ? 'rotateY(-5deg) rotateX(2deg)' : 'rotateY(-15deg) rotateX(5deg)'}`,
      transition: 'transform 0.5s ease-out',
      transformOrigin: 'center center',
    }}>
      <div style={{
        position: 'relative',
        width: '360px',
        height: '440px',
        transformStyle: 'preserve-3d',
      }}>
        {/* Front Face */}
        <div style={{
          position: 'absolute',
          width: '360px',
          height: '440px',
          transform: 'translateZ(100px)',
          background: 'linear-gradient(135deg, #F0EDE0 0%, #E0DCCF 100%)',
          boxShadow: 'inset 2px 2px 5px rgba(255,255,255,0.8), inset -5px -5px 15px rgba(0,0,0,0.1)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          paddingTop: '40px',
          border: '1px solid rgba(0,0,0,0.05)',
        }}>
          {/* Screen Inset */}
          <div style={{
            width: '280px',
            height: '220px',
            background: '#D1CEC7',
            borderRadius: '16px',
            boxShadow: 'inset 2px 2px 8px rgba(0,0,0,0.2), inset -2px -2px 8px rgba(255,255,255,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '30px',
          }}>
            <div className="crt-effect" style={{
              width: '260px',
              height: '200px',
              background: '#222529',
              borderRadius: '40% 40% 40% 40% / 10% 10% 10% 10%',
              position: 'relative',
              overflow: 'hidden',
              boxShadow: 'inset 0 0 20px rgba(0,0,0,1)',
            }}>
              <div style={{
                position: 'absolute',
                top: '10px', left: '10px', right: '10px', bottom: '10px',
                color: '#fff',
                fontFamily: "'VT323', monospace",
                padding: '15px',
                fontSize: '14px',
                textShadow: '0 0 2px rgba(255,255,255,0.5)',
                zIndex: 2,
              }}>
                <div style={{ display: 'flex', height: '100%' }}>
                  <div style={{ width: '30%', borderRight: '1px solid rgba(255,255,255,0.2)', padding: '10px', fontSize: '10px', color: '#ccc' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {[
                        { color: '#468CCF', label: 'System' },
                        { color: '#E57D25', label: 'Gift.pkg' },
                        { color: '#555', label: 'Archive' },
                        { color: '#555', label: 'Send' },
                        { color: '#555', label: 'Receive' },
                      ].map((item, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: item.color, flexShrink: 0 }} />
                          <span> {item.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div style={{ flex: 1, padding: '10px' }}>
                    <div style={{ fontSize: '10px', marginBottom: '4px', opacity: 0.7 }}>Send Agent v1.0</div>
                    <div style={{ background: '#fff', color: '#000', borderRadius: '2px', padding: '5px', marginTop: '10px', fontFamily: "'VT323', monospace", fontSize: '10px' }}>
                      <div style={{ borderBottom: '1px dotted #000', marginBottom: '5px', fontWeight: 'bold', display: 'flex', justifyContent: 'space-between' }}>
                        <span>Greeting.msg</span>
                        <span>[x]</span>
                      </div>
                      <Typewriter />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Logo badge */}
          <div style={{
            position: 'absolute',
            bottom: '30px',
            left: '30px',
            width: '20px',
            height: '26px',
            borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%',
            background: 'linear-gradient(180deg, #63B548 0%, #63B548 16.6%, #F6C829 16.6%, #F6C829 33.3%, #E57D25 33.3%, #E57D25 50%, #D83335 50%, #D83335 66.6%, #9C4595 66.6%, #9C4595 83.3%, #468CCF 83.3%, #468CCF 100%)',
            boxShadow: 'inset 1px 1px 2px rgba(0,0,0,0.2)',
          }} />

          {/* Floppy slot */}
          <div style={{
            width: '140px',
            height: '12px',
            background: '#333',
            borderRadius: '6px',
            boxShadow: 'inset 2px 2px 5px rgba(0,0,0,0.5)',
            marginLeft: '100px',
          }} />

          {/* Stickers */}
          <div style={{ position: 'absolute', zIndex: 5, width: '40px', height: '40px', background: '#C05621', borderRadius: '50%', bottom: '88px', left: '20px', transform: 'translateZ(101px) rotate(-10deg)', boxShadow: '1px 1px 2px rgba(0,0,0,0.2)' }} />
          <div style={{ position: 'absolute', zIndex: 5, width: '45px', height: '45px', background: '#fff', borderRadius: '8px', bottom: '98px', left: '50px', transform: 'translateZ(102px) rotate(15deg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', boxShadow: '1px 1px 2px rgba(0,0,0,0.2)' }}>🎁</div>
          <div style={{ position: 'absolute', zIndex: 5, width: '60px', height: '30px', background: '#8B0000', color: '#F0E68C', fontFamily: "'Courier New', monospace", fontSize: '6px', lineHeight: 1.3, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontWeight: 'bold', letterSpacing: '0.5px', bottom: '64px', left: '100px', transform: 'translateZ(101px) rotate(-2deg)', boxShadow: '1px 1px 2px rgba(0,0,0,0.2)' }}>
            INSTANT<br />DEPLOYMENT
          </div>

          {/* Grill */}
          <div style={{ position: 'absolute', bottom: '25px', right: '25px', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '2px', width: '30px', height: '20px' }}>
            {[...Array(8)].map((_, i) => (
              <div key={i} style={{ background: '#333', borderRadius: '1px', boxShadow: 'inset 1px 1px 1px rgba(0,0,0,0.5)' }} />
            ))}
          </div>
        </div>

        {/* Other faces */}
        <div style={{ position: 'absolute', width: '360px', height: '440px', transform: 'translateZ(-100px) rotateY(180deg)', background: '#C4C0B3', border: '1px solid rgba(0,0,0,0.05)' }} />
        <div style={{ position: 'absolute', width: '200px', height: '440px', transform: 'rotateY(-90deg) translateZ(100px)', background: '#E0DCCF', boxShadow: 'inset 10px 0 20px rgba(0,0,0,0.05)', border: '1px solid rgba(0,0,0,0.05)' }} />
        <div style={{ position: 'absolute', width: '200px', height: '440px', transform: 'rotateY(90deg) translateZ(260px)', background: '#C4C0B3', boxShadow: 'inset 10px 0 20px rgba(0,0,0,0.1)', border: '1px solid rgba(0,0,0,0.05)' }} />
        <div style={{ position: 'absolute', width: '360px', height: '200px', transform: 'rotateX(90deg) translateZ(100px)', background: '#F0EDE0', border: '1px solid rgba(0,0,0,0.05)' }} />
        <div style={{ position: 'absolute', width: '360px', height: '200px', transform: 'rotateX(-90deg) translateZ(340px)', background: '#A09C8F', boxShadow: '0 50px 80px rgba(0,0,0,0.3)', border: '1px solid rgba(0,0,0,0.05)' }} />

        {/* Keyboard */}
        <div style={{
          position: 'absolute',
          width: '360px',
          height: '140px',
          bottom: '-118px',
          transformStyle: 'preserve-3d',
          transformOrigin: 'top center',
          transform: 'translateZ(164px) rotateX(66deg)',
        }}>
          <div style={{ position: 'absolute', width: '100%', height: '100%', background: '#E0DCCF', transform: 'translateZ(9px)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '6px', padding: '15px', transform: 'translateZ(8px)', transformStyle: 'preserve-3d' }}>
              {[...Array(12)].map((_, i) => (
                <div key={`r1-${i}`} style={{ height: '27px', background: '#ECE8DA', borderRadius: '4px', boxShadow: '0 6px 0 #C4C0B3', transform: 'translateZ(1px)' }} />
              ))}
              <div style={{ height: '27px', background: '#ECE8DA', borderRadius: '4px', boxShadow: '0 6px 0 #C4C0B3', transform: 'translateZ(1px)', gridColumn: 'span 2' }} />
              {[...Array(9)].map((_, i) => (
                <div key={`r2-${i}`} style={{ height: '27px', background: '#ECE8DA', borderRadius: '4px', boxShadow: '0 6px 0 #C4C0B3', transform: 'translateZ(1px)' }} />
              ))}
              {[...Array(10)].map((_, i) => (
                <div key={`r3-${i}`} style={{ height: '27px', background: '#ECE8DA', borderRadius: '4px', boxShadow: '0 6px 0 #C4C0B3', transform: 'translateZ(1px)' }} />
              ))}
              <div style={{ height: '27px', background: '#ECE8DA', borderRadius: '4px', boxShadow: '0 6px 0 #C4C0B3', transform: 'translateZ(1px)', gridColumn: 'span 2' }} />
              <div style={{ height: '27px', background: '#ECE8DA', borderRadius: '4px', boxShadow: '0 6px 0 #C4C0B3', transform: 'translateZ(1px)' }} />
              <div style={{ height: '27px', background: '#ECE8DA', borderRadius: '4px', boxShadow: '0 6px 0 #C4C0B3', transform: 'translateZ(1px)', gridColumn: 'span 6' }} />
              <div style={{ height: '27px', background: '#ECE8DA', borderRadius: '4px', boxShadow: '0 6px 0 #C4C0B3', transform: 'translateZ(1px)' }} />
              <div style={{ height: '27px', background: '#ECE8DA', borderRadius: '4px', boxShadow: '0 6px 0 #C4C0B3', transform: 'translateZ(1px)' }} />
              <div style={{ height: '27px', background: '#ECE8DA', borderRadius: '4px', boxShadow: '0 6px 0 #C4C0B3', transform: 'translateZ(1px)' }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Gift form page
function GiftForm({ onBack }: { onBack: () => void }) {
  const [contactType, setContactType] = useState<'telegram' | 'email'>('telegram');
  const [recipientContact, setRecipientContact] = useState('');
  const [gifterName, setGifterName] = useState('');
  const [gifterEmail, setGifterEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [btnHovered, setBtnHovered] = useState(false);

  const handleGift = async () => {
    if (!recipientContact || !gifterName || !gifterEmail) return;
    setLoading(true);
    try {
      const res = await fetch('/api/gift', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gifterName, gifterEmail, recipientContact, contactType, message }),
      });
      const data = await res.json();
      if (data.checkoutUrl) window.location.href = data.checkoutUrl;
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '0.875rem 1rem',
    background: '#fff',
    border: '2px solid #E0DCCF',
    borderRadius: '8px',
    color: '#0f0f0f',
    fontFamily: "'EB Garamond', serif",
    fontSize: '1.1rem',
    outline: 'none',
    transition: 'border-color 0.2s',
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1.5rem',
      background: '#f4f1e6',
      fontFamily: "'EB Garamond', serif",
    }}>
      <div style={{ maxWidth: '480px', width: '100%' }}>
        <button
          onClick={onBack}
          style={{ background: 'none', border: 'none', color: '#888', fontSize: '1rem', cursor: 'pointer', fontFamily: "'EB Garamond', serif", marginBottom: '2rem' }}
        >
          ← back
        </button>

        <h2 style={{ fontSize: 'clamp(1.75rem, 5vw, 2.5rem)', fontWeight: 500, marginBottom: '0.5rem', letterSpacing: '-1px' }}>
          Who&apos;s the lucky friend?
        </h2>
        <p style={{ color: '#888', marginBottom: '2rem', fontSize: '1.1rem' }}>
          We&apos;ll send them a link to claim their agent.
        </p>

        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', background: '#E0DCCF', padding: '4px', borderRadius: '8px' }}>
          {(['telegram', 'email'] as const).map((type) => (
            <button
              key={type}
              onClick={() => setContactType(type)}
              style={{
                flex: 1,
                padding: '0.625rem',
                borderRadius: '6px',
                border: 'none',
                fontSize: '1rem',
                fontFamily: "'EB Garamond', serif",
                cursor: 'pointer',
                fontWeight: 500,
                transition: 'all 0.2s',
                background: contactType === type ? '#0f0f0f' : 'transparent',
                color: contactType === type ? '#f4f1e6' : '#666',
              }}
            >
              {type === 'telegram' ? '💬 Telegram' : '✉️ Email'}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <input
            type="text"
            placeholder={contactType === 'telegram' ? '@username' : 'friend@email.com'}
            value={recipientContact}
            onChange={(e) => setRecipientContact(e.target.value)}
            autoFocus
            style={inputStyle}
          />

          <div style={{ borderTop: '1px solid #E0DCCF', paddingTop: '1.25rem', marginTop: '0.25rem' }}>
            <p style={{ textTransform: 'uppercase', letterSpacing: '2px', fontSize: '0.7rem', color: '#999', marginBottom: '0.75rem', fontFamily: "'Courier New', monospace" }}>About you</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <input type="text" placeholder="your name" value={gifterName} onChange={(e) => setGifterName(e.target.value)} style={inputStyle} />
              <input type="email" placeholder="your email" value={gifterEmail} onChange={(e) => setGifterEmail(e.target.value)} style={inputStyle} />
            </div>
          </div>

          <textarea
            placeholder="add a personal message (optional)"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={3}
            style={{ ...inputStyle, resize: 'none' as const }}
          />

          <button
            onClick={handleGift}
            disabled={loading || !recipientContact || !gifterName || !gifterEmail}
            onMouseEnter={() => setBtnHovered(true)}
            onMouseLeave={() => setBtnHovered(false)}
            style={{
              width: '100%',
              padding: '1rem',
              background: loading || !recipientContact || !gifterName || !gifterEmail ? '#ccc' : (btnHovered ? 'transparent' : '#0f0f0f'),
              color: loading || !recipientContact || !gifterName || !gifterEmail ? '#999' : (btnHovered ? '#0f0f0f' : '#f4f1e6'),
              border: '2px solid #0f0f0f',
              borderRadius: '8px',
              fontSize: '1.25rem',
              fontFamily: "'EB Garamond', serif",
              cursor: loading || !recipientContact || !gifterName || !gifterEmail ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s',
            }}
          >
            {loading ? 'Setting up...' : 'Pay $25 & Send Gift →'}
          </button>

          <p style={{ textAlign: 'center', fontSize: '0.85rem', color: '#999' }}>
            Secure payment. Covers their first month.
          </p>
        </div>
      </div>
    </div>
  );
}

// Main page
export default function Home() {
  const [step, setStep] = useState<'intro' | 'form'>('intro');
  const [btnHovered, setBtnHovered] = useState(false);
  const [sceneHovered, setSceneHovered] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);

    // Inject fonts and CRT styles
    const style = document.createElement('style');
    style.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,600;1,400&family=VT323&display=swap');
      * { box-sizing: border-box; margin: 0; padding: 0; }
      .crt-effect::before {
        content: '';
        position: absolute;
        top: 0; left: 0; right: 0; bottom: 0;
        background: 
          linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%),
          linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06));
        background-size: 100% 2px, 3px 100%;
        z-index: 5;
        pointer-events: none;
        border-radius: 12px;
      }
      @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }
      .cursor-blink {
        display: inline-block;
        width: 8px;
        height: 15px;
        background: #fff;
        animation: blink 1s step-end infinite;
        vertical-align: middle;
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
      window.removeEventListener('resize', checkMobile);
    };
  }, []);

  if (step === 'form') {
    return <GiftForm onBack={() => setStep('intro')} />;
  }

  // Mobile layout
  if (isMobile) {
    return (
      <main style={{
        background: '#f4f1e6',
        fontFamily: "'EB Garamond', serif",
        color: '#0f0f0f',
        minHeight: '100vh',
        width: '100vw',
        overflowX: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '2rem 1.5rem',
      }}>
        {/* 3D Computer — scaled down, centered */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            perspective: '2000px',
            height: '320px',
            marginBottom: '1rem',
            marginTop: '1rem',
          }}
        >
          <Computer3D hovered={false} scale={0.55} />
        </div>

        {/* Content */}
        <div style={{ textAlign: 'center', maxWidth: '400px', width: '100%' }}>
          <h1 style={{ fontSize: '3rem', lineHeight: 0.85, margin: '0 0 1.5rem 0', letterSpacing: '-2px', fontWeight: 500 }}>
            <span style={{ display: 'block' }}>Give the gift</span>
            <span style={{ display: 'block', fontStyle: 'italic', fontFamily: "'EB Garamond', serif" }}>of AI.</span>
          </h1>
          <p style={{ fontSize: '1.15rem', lineHeight: 1.3, marginBottom: '1.5rem', fontFamily: "'EB Garamond', serif", letterSpacing: '-0.3px', color: '#444' }}>
            For just $25, gift a personal AI agent to anyone. It&apos;s ready to help the moment they plug in.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', alignItems: 'center' }}>
            <button
              onClick={() => setStep('form')}
              style={{
                display: 'inline-block',
                background: '#0f0f0f',
                color: '#f4f1e6',
                padding: '1rem 2.5rem',
                fontSize: '1.25rem',
                borderRadius: '8px',
                fontFamily: "'EB Garamond', serif",
                border: '2px solid #0f0f0f',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                width: '100%',
              }}
            >
              Send as Gift →
            </button>
            <div style={{ fontFamily: "'Courier New', monospace", fontSize: '1.25rem', fontWeight: 'bold', color: '#666' }}>$25.00</div>
          </div>

          <div style={{ marginTop: '2.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', textAlign: 'left' }}>
            {[
              { label: 'Agent Type', value: 'Personal Assistant' },
              { label: 'Delivery', value: 'Instant Deploy' },
              { label: 'License', value: '1 Month Included' },
              { label: 'Service', value: 'Send Agent' },
            ].map((spec, i) => (
              <div key={i}>
                <h4 style={{ margin: 0, textTransform: 'uppercase', letterSpacing: '1px', fontSize: '0.7rem', color: '#888' }}>{spec.label}</h4>
                <p style={{ margin: '0.25rem 0 0 0', fontFamily: "'Courier New', monospace", fontSize: '0.85rem' }}>{spec.value}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
    );
  }

  // Desktop layout
  return (
    <main style={{
      background: '#f4f1e6',
      fontFamily: "'EB Garamond', serif",
      color: '#0f0f0f',
      height: '100vh',
      width: '100vw',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      <div style={{
        position: 'relative',
        width: '100%',
        maxWidth: '1400px',
        height: '100vh',
        display: 'grid',
        gridTemplateColumns: '1fr 1.2fr',
        alignItems: 'center',
        padding: '4rem',
      }}>
        {/* Content */}
        <div style={{ paddingRight: '2rem', zIndex: 10, paddingLeft: '4rem' }}>
          <h1 style={{ fontSize: 'clamp(3rem, 5vw, 5rem)', lineHeight: 0.85, margin: '0 0 2rem 0', letterSpacing: '-2px', fontWeight: 500 }}>
            <span style={{ display: 'block' }}>Give the gift</span>
            <span style={{ display: 'block', fontStyle: 'italic', fontFamily: "'EB Garamond', serif", whiteSpace: 'nowrap', marginLeft: '-4px' }}>of AI.</span>
          </h1>
          <p style={{ fontSize: 'clamp(1.1rem, 1.5vw, 1.5rem)', lineHeight: 1.2, marginBottom: '2rem', maxWidth: '480px', fontFamily: "'EB Garamond', serif", letterSpacing: '-0.5px', color: '#444' }}>
            For just $25, deploy a sophisticated personal AI agent that can be gifted to anyone. It&apos;s a tireless digital assistant that organizes lives and drafts thoughts, ready to help the moment they plug in.
          </p>

          <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
            <button
              onClick={() => setStep('form')}
              onMouseEnter={() => setBtnHovered(true)}
              onMouseLeave={() => setBtnHovered(false)}
              style={{
                display: 'inline-block',
                background: btnHovered ? 'transparent' : '#0f0f0f',
                color: btnHovered ? '#0f0f0f' : '#f4f1e6',
                padding: '1rem 2rem',
                fontSize: '1.25rem',
                borderRadius: '8px',
                fontFamily: "'EB Garamond', serif",
                border: '2px solid #0f0f0f',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              Send as Gift
            </button>
            <div style={{ fontFamily: "'Courier New', monospace", fontSize: '1.5rem', fontWeight: 'bold' }}>$25.00</div>
          </div>

          <div style={{ marginTop: '4rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', maxWidth: '400px' }}>
            {[
              { label: 'Agent Type', value: 'Personal Assistant' },
              { label: 'Delivery', value: 'Instant Deploy' },
              { label: 'License', value: '1 Month Included' },
              { label: 'Service', value: 'Send Agent' },
            ].map((spec, i) => (
              <div key={i}>
                <h4 style={{ margin: 0, textTransform: 'uppercase', letterSpacing: '1px', fontSize: '0.8rem' }}>{spec.label}</h4>
                <p style={{ margin: '0.5rem 0 0 0', fontFamily: "'Courier New', monospace" }}>{spec.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 3D Computer */}
        <div
          style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', perspective: '2000px', height: '100%', position: 'relative' }}
          onMouseEnter={() => setSceneHovered(true)}
          onMouseLeave={() => setSceneHovered(false)}
        >
          <Computer3D hovered={sceneHovered} />
        </div>
      </div>
    </main>
  );
}
