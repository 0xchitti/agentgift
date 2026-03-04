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
      <main className="min-h-screen flex flex-col items-center justify-center px-6">
        <div className="max-w-lg w-full text-center space-y-8">
          <div className="text-6xl">🎁</div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
            gift an AI agent
          </h1>
          <p className="text-lg text-zinc-400 leading-relaxed">
            give your friend a personal AI agent. they claim it, pick who it becomes, and it's ready in 2 minutes. you pay the first month, they keep it if they love it.
          </p>
          <div className="pt-4 space-y-3">
            <button
              onClick={() => setStep('form')}
              className="w-full py-4 px-8 bg-white text-black font-semibold rounded-xl text-lg hover:bg-zinc-200 transition-colors"
            >
              gift an agent — $25
            </button>
            <p className="text-sm text-zinc-500">covers their first month. no commitment after.</p>
          </div>
        </div>

        <div className="max-w-2xl w-full mt-32 grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
          <div className="space-y-2">
            <div className="text-2xl">1</div>
            <p className="text-sm text-zinc-400">enter their telegram or email</p>
          </div>
          <div className="space-y-2">
            <div className="text-2xl">2</div>
            <p className="text-sm text-zinc-400">they get a message to claim it</p>
          </div>
          <div className="space-y-2">
            <div className="text-2xl">3</div>
            <p className="text-sm text-zinc-400">they pick a persona and it's live</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div className="max-w-md w-full space-y-8">
        <button
          onClick={() => setStep('intro')}
          className="text-zinc-500 hover:text-white text-sm transition-colors"
        >
          ← back
        </button>

        <div>
          <h2 className="text-2xl font-bold">who's the lucky friend?</h2>
          <p className="text-zinc-400 mt-1 text-sm">we'll send them a message to claim their agent</p>
        </div>

        <div className="space-y-5">
          {/* Contact type toggle */}
          <div className="flex gap-2">
            <button
              onClick={() => setContactType('telegram')}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                contactType === 'telegram'
                  ? 'bg-white text-black'
                  : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
              }`}
            >
              Telegram
            </button>
            <button
              onClick={() => setContactType('email')}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                contactType === 'email'
                  ? 'bg-white text-black'
                  : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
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
            className="w-full py-3 px-4 bg-zinc-900 border border-zinc-800 rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-600 transition-colors"
          />

          <div className="border-t border-zinc-800 pt-5 space-y-4">
            <p className="text-xs text-zinc-500 uppercase tracking-wide">about you</p>
            <input
              type="text"
              placeholder="your name"
              value={gifterName}
              onChange={(e) => setGifterName(e.target.value)}
              className="w-full py-3 px-4 bg-zinc-900 border border-zinc-800 rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-600 transition-colors"
            />
            <input
              type="email"
              placeholder="your email"
              value={gifterEmail}
              onChange={(e) => setGifterEmail(e.target.value)}
              className="w-full py-3 px-4 bg-zinc-900 border border-zinc-800 rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-600 transition-colors"
            />
          </div>

          <textarea
            placeholder="add a message (optional)"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={3}
            className="w-full py-3 px-4 bg-zinc-900 border border-zinc-800 rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-600 transition-colors resize-none"
          />

          <button
            onClick={handleGift}
            disabled={loading || !recipientContact || !gifterName || !gifterEmail}
            className="w-full py-4 px-8 bg-white text-black font-semibold rounded-xl text-lg hover:bg-zinc-200 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {loading ? 'setting up...' : 'pay $25 & send gift'}
          </button>
        </div>
      </div>
    </main>
  );
}
