import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';

// Called by NanoClaw after each agent interaction to track token usage
export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    if (authHeader !== `Bearer ${process.env.USAGE_API_SECRET}`) {
      return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
    }

    const { giftId, tokensUsed } = await req.json();

    if (!giftId || typeof tokensUsed !== 'number') {
      return NextResponse.json({ error: 'missing giftId or tokensUsed' }, { status: 400 });
    }

    const supabase = createServerClient();

    // Get current usage
    const { data: usage, error: fetchErr } = await supabase
      .from('usage')
      .select('*')
      .eq('gift_id', giftId)
      .single();

    if (fetchErr || !usage) {
      return NextResponse.json({ error: 'usage record not found' }, { status: 404 });
    }

    const newTotal = usage.tokens_used + tokensUsed;
    const limitExceeded = newTotal >= usage.token_limit;

    // Update usage
    await supabase
      .from('usage')
      .update({
        tokens_used: newTotal,
        messages_sent: usage.messages_sent + 1,
        updated_at: new Date().toISOString(),
      })
      .eq('gift_id', giftId);

    // If limit exceeded, mark gift as expired
    if (limitExceeded) {
      await supabase
        .from('gifts')
        .update({ status: 'expired' })
        .eq('id', giftId);
    }

    return NextResponse.json({
      tokensUsed: newTotal,
      tokenLimit: usage.token_limit,
      remaining: Math.max(0, usage.token_limit - newTotal),
      limitExceeded,
    });
  } catch (err) {
    console.error('usage track error:', err);
    return NextResponse.json({ error: 'internal error' }, { status: 500 });
  }
}
