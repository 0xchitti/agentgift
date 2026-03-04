'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';

function SuccessContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const claimUrl = token ? `${typeof window !== 'undefined' ? window.location.origin : ''}/claim/${token}` : '';
  const [copied, setCopied] = useState(false);

  const copyLink = () => {
    navigator.clipboard.writeText(claimUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-6 relative overflow-hidden">
      <div className="absolute top-[-20%] left-[20%] w-[500px] h-[500px] bg-green-500/8 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-md w-full text-center space-y-8 relative z-10">
        <div className="text-7xl">✅</div>

        <div className="space-y-3">
          <h1 className="text-4xl font-bold bg-gradient-to-b from-white to-zinc-400 bg-clip-text text-transparent">
            gift sent!
          </h1>
          <p className="text-zinc-400 leading-relaxed">
            share this link with your friend. they&apos;ll set up their agent and be live in 2 minutes.
          </p>
        </div>

        {claimUrl && (
          <div className="space-y-3">
            <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-4 text-sm text-zinc-300 break-all font-mono">
              {claimUrl}
            </div>
            <button
              onClick={copyLink}
              className={`w-full py-3.5 px-6 font-semibold rounded-2xl transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] ${
                copied
                  ? 'bg-green-500 text-white'
                  : 'bg-white text-black shadow-[0_0_30px_rgba(255,255,255,0.1)]'
              }`}
            >
              {copied ? '✓ copied!' : 'copy claim link'}
            </button>
          </div>
        )}

        <p className="text-xs text-zinc-600">
          we&apos;ll also try to notify them directly. the link works either way.
        </p>
      </div>
    </main>
  );
}

export default function GiftSuccess() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="flex items-center gap-3 text-zinc-500">
            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            loading...
          </div>
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  );
}
