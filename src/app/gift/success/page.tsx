'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

function SuccessContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const claimUrl = token ? `${typeof window !== 'undefined' ? window.location.origin : ''}/claim/${token}` : '';

  const copyLink = () => {
    navigator.clipboard.writeText(claimUrl);
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="text-6xl">✅</div>
        <h1 className="text-3xl font-bold">gift sent!</h1>
        <p className="text-zinc-400">
          share this link with your friend. when they open it, they'll set up their agent and be live in 2 minutes.
        </p>

        {claimUrl && (
          <div className="space-y-3">
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 text-sm text-zinc-300 break-all">
              {claimUrl}
            </div>
            <button
              onClick={copyLink}
              className="w-full py-3 px-6 bg-white text-black font-semibold rounded-xl hover:bg-zinc-200 transition-colors"
            >
              copy claim link
            </button>
          </div>
        )}

        <p className="text-xs text-zinc-500">
          we'll also try to send them a message directly. the link works either way.
        </p>
      </div>
    </main>
  );
}

export default function GiftSuccess() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-zinc-500">loading...</div>}>
      <SuccessContent />
    </Suspense>
  );
}
