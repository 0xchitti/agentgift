'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { personas } from '@/lib/personas';

type GiftInfo = {
  gifterName: string;
  message?: string;
  status: string;
};

type AgentResult = {
  agentName?: string;
  persona?: { id: string; name: string; emoji: string };
  telegramLink?: string;
};

export default function ClaimPage() {
  const params = useParams();
  const token = params.token as string;

  const [step, setStep] = useState<'loading' | 'welcome' | 'name' | 'persona' | 'deploying' | 'done' | 'error'>('loading');
  const [gift, setGift] = useState<GiftInfo | null>(null);
  const [name, setName] = useState('');
  const [selectedPersona, setSelectedPersona] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [progress, setProgress] = useState('');
  const [agentResult, setAgentResult] = useState<AgentResult | null>(null);

  useEffect(() => {
    fetch(`/api/claim/${token}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) {
          setError(data.error);
          setStep('error');
        } else {
          setGift(data);
          if (data.status === 'claimed' || data.status === 'active') {
            setStep('done');
          } else {
            setStep('welcome');
          }
        }
      })
      .catch(() => {
        setError('something went wrong');
        setStep('error');
      });
  }, [token]);

  const handleClaim = async () => {
    if (!name || !selectedPersona) return;
    setStep('deploying');
    setProgress('creating your agent...');

    try {
      const res = await fetch(`/api/claim/${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, personaId: selectedPersona }),
      });

      const reader = res.body?.getReader();
      if (!reader) throw new Error('no stream');

      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const text = decoder.decode(value);
        const lines = text.split('\n').filter(Boolean);
        for (const line of lines) {
          try {
            const event = JSON.parse(line);
            if (event.progress) setProgress(event.progress);
            if (event.done) {
              setAgentResult({
                agentName: event.agentName,
                persona: event.persona,
                telegramLink: event.telegramLink,
              });
              setStep('done');
            }
            if (event.error) {
              setError(event.error);
              setStep('error');
            }
          } catch {}
        }
      }
    } catch {
      setError('failed to set up your agent');
      setStep('error');
    }
  };

  if (step === 'loading') {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="flex items-center gap-3 text-zinc-500">
          <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          loading your gift...
        </div>
      </main>
    );
  }

  if (step === 'error') {
    return (
      <main className="min-h-screen flex items-center justify-center px-6">
        <div className="text-center space-y-4">
          <div className="text-5xl">😕</div>
          <p className="text-zinc-400 max-w-sm">{error}</p>
        </div>
      </main>
    );
  }

  if (step === 'done') {
    return (
      <main style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem', background: '#f4f1e6', fontFamily: "'EB Garamond', serif" }}>
        <div style={{ maxWidth: '480px', width: '100%', textAlign: 'center' }}>
          <div style={{ fontSize: '5rem', marginBottom: '1rem' }}>
            {agentResult?.persona?.emoji || '🤖'}
          </div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 500, marginBottom: '0.5rem', letterSpacing: '-1px' }}>
            your agent is live
          </h1>
          <p style={{ color: '#666', fontSize: '1.15rem', marginBottom: '2rem' }}>
            {agentResult?.persona?.name ? `Your ${agentResult.persona.name} agent is ready.` : 'Your agent is ready.'} Open Telegram and start chatting.
          </p>

          {agentResult?.telegramLink && (
            <a
              href={agentResult.telegramLink}
              style={{
                display: 'inline-block',
                background: '#0088cc',
                color: '#fff',
                padding: '1rem 2.5rem',
                fontSize: '1.25rem',
                borderRadius: '8px',
                fontFamily: "'EB Garamond', serif",
                textDecoration: 'none',
                fontWeight: 500,
                marginBottom: '1.5rem',
              }}
            >
              💬 Open in Telegram
            </a>
          )}

          <p style={{ color: '#999', fontSize: '0.9rem', marginTop: '2rem' }}>
            First month is covered by {gift?.gifterName || 'your friend'}. After that it&apos;s $25/mo.
          </p>
        </div>
      </main>
    );
  }

  if (step === 'welcome') {
    return (
      <main className="min-h-screen flex items-center justify-center px-6 relative overflow-hidden">
        <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] bg-purple-500/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="max-w-md w-full text-center space-y-8 relative z-10">
          <div className="relative inline-block">
            <div className="text-7xl animate-bounce">🎁</div>
            <div className="absolute -inset-4 bg-purple-500/20 rounded-full blur-2xl -z-10" />
          </div>
          <div className="space-y-3">
            <h1 className="text-3xl font-bold bg-gradient-to-b from-white to-zinc-400 bg-clip-text text-transparent">
              someone gifted you an AI agent
            </h1>
            {gift?.gifterName && (
              <p className="text-zinc-400">
                from <span className="text-white font-medium">{gift.gifterName}</span>
              </p>
            )}
          </div>
          {gift?.message && (
            <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-5 text-zinc-300 italic leading-relaxed">
              &ldquo;{gift.message}&rdquo;
            </div>
          )}
          <button
            onClick={() => setStep('name')}
            className="w-full py-4 px-8 bg-white text-black font-semibold rounded-2xl text-lg hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 shadow-[0_0_30px_rgba(255,255,255,0.1)]"
          >
            claim your agent →
          </button>
        </div>
      </main>
    );
  }

  if (step === 'name') {
    return (
      <main className="min-h-screen flex items-center justify-center px-6 relative overflow-hidden">
        <div className="absolute bottom-[-20%] left-[-10%] w-[400px] h-[400px] bg-blue-500/8 rounded-full blur-[120px] pointer-events-none" />
        <div className="max-w-md w-full space-y-8 relative z-10">
          <div>
            <h2 className="text-3xl font-bold bg-gradient-to-b from-white to-zinc-400 bg-clip-text text-transparent">
              what&apos;s your name?
            </h2>
            <p className="text-zinc-500 mt-2 text-sm">your agent will use this to talk to you</p>
          </div>
          <input
            type="text"
            placeholder="your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
            className="w-full py-3.5 px-4 bg-zinc-900/50 border border-zinc-800/50 rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-600 focus:ring-1 focus:ring-zinc-600/50 transition-all text-lg"
            onKeyDown={(e) => e.key === 'Enter' && name && setStep('persona')}
          />
          <button
            onClick={() => setStep('persona')}
            disabled={!name}
            className="w-full py-4 px-8 bg-white text-black font-semibold rounded-2xl text-lg hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 disabled:opacity-30 disabled:hover:scale-100 shadow-[0_0_30px_rgba(255,255,255,0.1)]"
          >
            next →
          </button>
        </div>
      </main>
    );
  }

  if (step === 'persona') {
    return (
      <main className="min-h-screen flex items-center justify-center px-6 py-12 relative overflow-hidden">
        <div className="absolute top-[-10%] left-[30%] w-[400px] h-[400px] bg-purple-500/8 rounded-full blur-[120px] pointer-events-none" />
        <div className="max-w-lg w-full space-y-8 relative z-10">
          <div>
            <h2 className="text-3xl font-bold bg-gradient-to-b from-white to-zinc-400 bg-clip-text text-transparent">
              pick a persona
            </h2>
            <p className="text-zinc-500 mt-2 text-sm">this loads your agent with the right skills. you can always change later.</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {personas.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedPersona(p.id)}
                className={`group p-5 rounded-2xl border text-left transition-all duration-200 ${
                  selectedPersona === p.id
                    ? 'border-white/30 bg-zinc-900 shadow-[0_0_30px_rgba(255,255,255,0.05)] scale-[1.02]'
                    : 'border-zinc-800/50 bg-zinc-900/30 hover:border-zinc-700/50 hover:bg-zinc-900/50'
                }`}
              >
                <div className="text-3xl mb-3">{p.emoji}</div>
                <div className="font-semibold text-white">{p.name}</div>
                <div className="text-xs text-zinc-500 mt-1.5 leading-relaxed">{p.description}</div>
              </button>
            ))}
          </div>
          <button
            onClick={handleClaim}
            disabled={!selectedPersona}
            className="w-full py-4 px-8 bg-white text-black font-semibold rounded-2xl text-lg hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 disabled:opacity-30 disabled:hover:scale-100 shadow-[0_0_30px_rgba(255,255,255,0.1)]"
          >
            create my agent ⚡
          </button>
        </div>
      </main>
    );
  }

  // deploying
  return (
    <main className="min-h-screen flex items-center justify-center px-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-purple-500/5 to-transparent pointer-events-none" />
      <div className="max-w-md w-full text-center space-y-8 relative z-10">
        <div className="relative inline-block">
          <div className="text-6xl animate-pulse">⚡</div>
          <div className="absolute -inset-8 bg-yellow-500/10 rounded-full blur-3xl -z-10 animate-pulse" />
        </div>
        <div className="space-y-3">
          <h2 className="text-3xl font-bold bg-gradient-to-b from-white to-zinc-400 bg-clip-text text-transparent">
            setting up your agent
          </h2>
          <p className="text-zinc-400">{progress}</p>
        </div>
        <div className="w-full bg-zinc-800/50 rounded-full h-1.5 overflow-hidden">
          <div
            className="bg-gradient-to-r from-purple-500 to-blue-500 h-full rounded-full transition-all duration-1000"
            style={{
              width: progress.includes('ready') ? '100%' : progress.includes('installing') ? '80%' : progress.includes('deploying') ? '50%' : '20%',
            }}
          />
        </div>
      </div>
    </main>
  );
}
