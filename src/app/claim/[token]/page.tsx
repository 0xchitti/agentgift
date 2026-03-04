'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { personas } from '@/lib/personas';

type GiftInfo = {
  gifterName: string;
  message?: string;
  status: string;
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
            if (event.done) setStep('done');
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
        <div className="text-zinc-500">loading...</div>
      </main>
    );
  }

  if (step === 'error') {
    return (
      <main className="min-h-screen flex items-center justify-center px-6">
        <div className="text-center space-y-4">
          <div className="text-4xl">😕</div>
          <p className="text-zinc-400">{error}</p>
        </div>
      </main>
    );
  }

  if (step === 'done') {
    return (
      <main className="min-h-screen flex items-center justify-center px-6">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="text-6xl">🎉</div>
          <h1 className="text-3xl font-bold">your agent is live</h1>
          <p className="text-zinc-400">
            open Telegram and start chatting. your agent is ready and loaded with skills for you.
          </p>
          <p className="text-sm text-zinc-500">
            your first month is covered. after that it's $25/mo to keep it running.
          </p>
        </div>
      </main>
    );
  }

  if (step === 'welcome') {
    return (
      <main className="min-h-screen flex items-center justify-center px-6">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="text-6xl">🎁</div>
          <h1 className="text-3xl font-bold">someone gifted you an AI agent</h1>
          {gift?.gifterName && (
            <p className="text-zinc-400">from {gift.gifterName}</p>
          )}
          {gift?.message && (
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 text-zinc-300 italic">
              "{gift.message}"
            </div>
          )}
          <button
            onClick={() => setStep('name')}
            className="w-full py-4 px-8 bg-white text-black font-semibold rounded-xl text-lg hover:bg-zinc-200 transition-colors"
          >
            claim your agent
          </button>
        </div>
      </main>
    );
  }

  if (step === 'name') {
    return (
      <main className="min-h-screen flex items-center justify-center px-6">
        <div className="max-w-md w-full space-y-8">
          <div>
            <h2 className="text-2xl font-bold">what's your name?</h2>
            <p className="text-zinc-400 mt-1 text-sm">your agent will use this to talk to you</p>
          </div>
          <input
            type="text"
            placeholder="your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
            className="w-full py-3 px-4 bg-zinc-900 border border-zinc-800 rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-600 transition-colors"
            onKeyDown={(e) => e.key === 'Enter' && name && setStep('persona')}
          />
          <button
            onClick={() => setStep('persona')}
            disabled={!name}
            className="w-full py-4 px-8 bg-white text-black font-semibold rounded-xl text-lg hover:bg-zinc-200 transition-colors disabled:opacity-40"
          >
            next
          </button>
        </div>
      </main>
    );
  }

  if (step === 'persona') {
    return (
      <main className="min-h-screen flex items-center justify-center px-6 py-12">
        <div className="max-w-lg w-full space-y-8">
          <div>
            <h2 className="text-2xl font-bold">pick a persona</h2>
            <p className="text-zinc-400 mt-1 text-sm">this loads your agent with the right skills. you can always change it later.</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {personas.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedPersona(p.id)}
                className={`p-4 rounded-xl border text-left transition-all ${
                  selectedPersona === p.id
                    ? 'border-white bg-zinc-900'
                    : 'border-zinc-800 bg-zinc-900/50 hover:border-zinc-600'
                }`}
              >
                <div className="text-2xl mb-2">{p.emoji}</div>
                <div className="font-semibold">{p.name}</div>
                <div className="text-xs text-zinc-500 mt-1">{p.description}</div>
              </button>
            ))}
          </div>
          <button
            onClick={handleClaim}
            disabled={!selectedPersona}
            className="w-full py-4 px-8 bg-white text-black font-semibold rounded-xl text-lg hover:bg-zinc-200 transition-colors disabled:opacity-40"
          >
            create my agent
          </button>
        </div>
      </main>
    );
  }

  // deploying
  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="text-5xl animate-pulse">⚡</div>
        <h2 className="text-2xl font-bold">setting up your agent</h2>
        <p className="text-zinc-400">{progress}</p>
        <div className="w-full bg-zinc-800 rounded-full h-1 overflow-hidden">
          <div className="bg-white h-full rounded-full animate-[loading_2s_ease-in-out_infinite]" style={{ width: '60%' }} />
        </div>
      </div>
    </main>
  );
}
