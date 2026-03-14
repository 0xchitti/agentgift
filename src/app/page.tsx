'use client';

import { useState } from 'react';

export default function Home() {
  const [step, setStep] = useState<'intro' | 'form'>('intro');
  const [contactType, setContactType] = useState<'telegram' | 'email'>('telegram');
  const [recipientContact, setRecipientContact] = useState('');
  const [gifterName, setGifterName] = useState('');
  const [gifterEmail, setGifterEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGift = async () => {
    if (!recipientContact || !gifterName || !gifterEmail) return;
    setLoading(true);
    try {
      const res = await fetch('/api/gift', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gifterName,
          gifterEmail,
          recipientContact,
          contactType,
          message,
        }),
      });
      const data = await res.json();
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (step === 'intro') {
    return (
      <main className="min-h-screen" style={{ background: '#f4f1e6', fontFamily: "'EB Garamond', serif" }}>
        <div className="container mx-auto px-6 py-24">
          <div className="grid lg:grid-cols-2 gap-16 items-center min-h-[80vh]">
            {/* Content */}
            <div>
              <h1 className="text-6xl lg:text-7xl font-light leading-tight mb-8" style={{ color: '#0f0f0f' }}>
                Give the gift <br />
                <em style={{ fontStyle: 'italic' }}>of AI.</em>
              </h1>
              
              <p className="text-2xl text-gray-700 mb-12 max-w-lg leading-relaxed">
                Your friend gets a personal AI agent. They pick who it becomes, and it's ready in 2 minutes. 
                You cover the first month — they keep it if they love it.
              </p>

              <div className="flex items-center gap-6 mb-16">
                <button
                  onClick={() => setStep('form')}
                  className="px-8 py-4 text-2xl font-medium border-2 transition-all duration-200 rounded-lg"
                  style={{ 
                    background: '#0f0f0f', 
                    color: '#f4f1e6', 
                    borderColor: '#0f0f0f'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = '#0f0f0f';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = '#0f0f0f';
                    e.currentTarget.style.color = '#f4f1e6';
                  }}
                >
                  Gift an Agent
                </button>
                <span className="text-2xl font-mono font-bold">$25</span>
              </div>

              <div className="grid grid-cols-2 gap-8 max-w-md">
                <div>
                  <h4 className="text-sm uppercase tracking-wide text-gray-600 mb-2">Token Limit</h4>
                  <p className="font-mono">500k tokens</p>
                </div>
                <div>
                  <h4 className="text-sm uppercase tracking-wide text-gray-600 mb-2">Duration</h4>
                  <p className="font-mono">1 month</p>
                </div>
                <div>
                  <h4 className="text-sm uppercase tracking-wide text-gray-600 mb-2">Personas</h4>
                  <p className="font-mono">6 available</p>
                </div>
                <div>
                  <h4 className="text-sm uppercase tracking-wide text-gray-600 mb-2">Platform</h4>
                  <p className="font-mono">Telegram</p>
                </div>
              </div>
            </div>

            {/* Retro Computer Visual */}
            <div className="flex justify-center items-center">
              <div className="relative" style={{ 
                width: '400px', 
                height: '500px',
                background: 'linear-gradient(135deg, #F0EDE0 0%, #E0DCCF 100%)',
                borderRadius: '12px',
                boxShadow: 'inset 2px 2px 8px rgba(255,255,255,0.8), inset -8px -8px 24px rgba(0,0,0,0.1), 0 20px 40px rgba(0,0,0,0.1)',
                padding: '40px'
              }}>
                {/* CRT Screen */}
                <div style={{
                  width: '320px',
                  height: '240px',
                  background: '#D1CEC7',
                  borderRadius: '20px',
                  boxShadow: 'inset 2px 2px 12px rgba(0,0,0,0.3), inset -2px -2px 12px rgba(255,255,255,0.5)',
                  marginBottom: '30px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <div style={{
                    width: '300px',
                    height: '220px',
                    background: '#222529',
                    borderRadius: '16px',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    padding: '20px',
                    fontFamily: 'monospace',
                    fontSize: '14px',
                    color: '#fff'
                  }}>
                    <div style={{ marginBottom: '10px', opacity: 0.7 }}>AgentGift v1.0</div>
                    <div style={{ 
                      background: 'rgba(255,255,255,0.9)', 
                      color: '#000', 
                      padding: '8px',
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontFamily: 'monospace'
                    }}>
                      <div style={{ borderBottom: '1px dotted #000', marginBottom: '5px', display: 'flex', justifyContent: 'space-between' }}>
                        <span>Deploy.log</span>
                        <span>[x]</span>
                      </div>
                      Gift detected.<br />
                      Initializing Agent...<br />
                      Personal AI ready for deployment.<br />
                      To: [Recipient] From: You.
                    </div>
                  </div>
                </div>

                {/* Rainbow Apple Logo */}
                <div style={{
                  position: 'absolute',
                  bottom: '40px',
                  left: '40px',
                  width: '24px',
                  height: '30px',
                  borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%',
                  background: 'linear-gradient(180deg, #63B548 0%, #63B548 16.6%, #F6C829 16.6%, #F6C829 33.3%, #E57D25 33.3%, #E57D25 50%, #D83335 50%, #D83335 66.6%, #9C4595 66.6%, #9C4595 83.3%, #468CCF 83.3%, #468CCF 100%)',
                  boxShadow: 'inset 1px 1px 2px rgba(0,0,0,0.2)'
                }} />

                {/* Floppy Drive */}
                <div style={{
                  position: 'absolute',
                  bottom: '100px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: '160px',
                  height: '16px',
                  background: '#333',
                  borderRadius: '8px',
                  boxShadow: 'inset 2px 2px 8px rgba(0,0,0,0.5)'
                }} />

                {/* Stickers */}
                <div style={{
                  position: 'absolute',
                  bottom: '120px',
                  left: '30px',
                  fontSize: '32px'
                }}>🎁</div>

                <div style={{
                  position: 'absolute',
                  bottom: '80px',
                  right: '30px',
                  background: '#8B0000',
                  color: '#F0E68C',
                  padding: '4px 8px',
                  fontSize: '8px',
                  fontFamily: 'monospace',
                  textAlign: 'center',
                  borderRadius: '3px',
                  transform: 'rotate(-5deg)',
                  boxShadow: '1px 1px 2px rgba(0,0,0,0.3)'
                }}>
                  INSTANT<br />DEPLOYMENT
                </div>
              </div>
            </div>
          </div>

          {/* How it works */}
          <div className="grid md:grid-cols-3 gap-12 mt-32 text-center">
            <div>
              <div className="text-4xl mb-6">1</div>
              <p className="text-lg text-gray-600">Enter their telegram or email</p>
            </div>
            <div>
              <div className="text-4xl mb-6">2</div>
              <p className="text-lg text-gray-600">They get a message to claim it</p>
            </div>
            <div>
              <div className="text-4xl mb-6">3</div>
              <p className="text-lg text-gray-600">They pick a persona and it's live</p>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen" style={{ background: '#f4f1e6', fontFamily: "'EB Garamond', serif" }}>
      <div className="container mx-auto px-6 py-12">
        <div className="max-w-2xl mx-auto">
          <button
            onClick={() => setStep('intro')}
            className="mb-8 px-6 py-2 border-2 border-gray-800 text-gray-800 rounded-lg hover:bg-gray-800 hover:text-white transition-colors"
          >
            ← Back
          </button>

          <div className="mb-8">
            <h2 className="text-4xl font-light mb-4">Who's the lucky friend?</h2>
            <p className="text-xl text-gray-600">We'll send them a message to claim their agent</p>
          </div>

          <div className="space-y-6">
            {/* Contact type toggle */}
            <div className="flex gap-3">
              <button
                onClick={() => setContactType('telegram')}
                className={`flex-1 py-3 px-6 text-lg font-medium rounded-lg border-2 transition-colors ${
                  contactType === 'telegram'
                    ? 'bg-gray-800 text-white border-gray-800'
                    : 'bg-white text-gray-800 border-gray-800 hover:bg-gray-50'
                }`}
              >
                Telegram
              </button>
              <button
                onClick={() => setContactType('email')}
                className={`flex-1 py-3 px-6 text-lg font-medium rounded-lg border-2 transition-colors ${
                  contactType === 'email'
                    ? 'bg-gray-800 text-white border-gray-800'
                    : 'bg-white text-gray-800 border-gray-800 hover:bg-gray-50'
                }`}
              >
                Email
              </button>
            </div>

            <input
              type="text"
              placeholder={contactType === 'telegram' ? '@username' : 'friend@email.com'}
              value={recipientContact}
              onChange={(e) => setRecipientContact(e.target.value)}
              className="w-full py-4 px-6 text-xl border-2 border-gray-800 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-gray-400"
            />

            <div className="grid md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Your name"
                value={gifterName}
                onChange={(e) => setGifterName(e.target.value)}
                className="py-4 px-6 text-xl border-2 border-gray-800 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-gray-400"
              />
              <input
                type="email"
                placeholder="Your email"
                value={gifterEmail}
                onChange={(e) => setGifterEmail(e.target.value)}
                className="py-4 px-6 text-xl border-2 border-gray-800 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-gray-400"
              />
            </div>

            <textarea
              placeholder="Add a message (optional)"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              className="w-full py-4 px-6 text-xl border-2 border-gray-800 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-gray-400 resize-none"
            />

            <button
              onClick={handleGift}
              disabled={loading || !recipientContact || !gifterName || !gifterEmail}
              className="w-full py-5 px-8 text-2xl font-medium bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Setting up...' : 'Pay $25 & Send Gift'}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}