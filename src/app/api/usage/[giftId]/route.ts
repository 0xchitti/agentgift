import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ giftId: string }> }
) {
  const { giftId } = await params;
  const supabase = createServerClient();

  const { data: usage, error } = await supabase
    .from('usage')
    .select('tokens_used, token_limit, messages_sent, last_reset, updated_at')
    .eq('gift_id', giftId)
    .single();

  if (error || !usage) {
    return NextResponse.json({ error: 'not found' }, { status: 404 });
  }

  return NextResponse.json({
    tokensUsed: usage.tokens_used,
    tokenLimit: usage.token_limit,
    remaining: Math.max(0, usage.token_limit - usage.tokens_used),
    messagesSent: usage.messages_sent,
    lastReset: usage.last_reset,
    percentUsed: Math.round((usage.tokens_used / usage.token_limit) * 100),
  });
}
