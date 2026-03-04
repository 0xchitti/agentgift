import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';
import { personas } from '@/lib/personas';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ giftId: string }> }
) {
  const { giftId } = await params;
  const supabase = createServerClient();

  const { data: gift, error: giftErr } = await supabase
    .from('gifts')
    .select('*')
    .eq('id', giftId)
    .single();

  if (giftErr || !gift) {
    return NextResponse.json({ error: 'agent not found' }, { status: 404 });
  }

  const { data: usage } = await supabase
    .from('usage')
    .select('tokens_used, token_limit, messages_sent, updated_at')
    .eq('gift_id', giftId)
    .single();

  const persona = personas.find((p) => p.id === gift.persona_id);

  return NextResponse.json({
    id: gift.id,
    status: gift.status,
    recipientName: gift.recipient_name,
    persona: persona ? { id: persona.id, name: persona.name, emoji: persona.emoji } : null,
    giftedBy: gift.gifter_name,
    createdAt: gift.created_at,
    claimedAt: gift.claimed_at,
    usage: usage
      ? {
          tokensUsed: usage.tokens_used,
          tokenLimit: usage.token_limit,
          remaining: Math.max(0, usage.token_limit - usage.tokens_used),
          percentUsed: Math.round((usage.tokens_used / usage.token_limit) * 100),
          messagesSent: usage.messages_sent,
        }
      : null,
  });
}
