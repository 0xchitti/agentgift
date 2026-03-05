import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';

// Master Telegram bot webhook — routes messages to the correct agent
export async function POST(req: NextRequest) {
  try {
    const update = await req.json();
    const message = update.message;

    if (!message) {
      return NextResponse.json({ ok: true });
    }

    const chatId = message.chat.id;
    const text = message.text || '';
    const userId = message.from?.id;

    // Handle /start command with agent deeplink
    if (text.startsWith('/start agent_')) {
      const agentCode = text.replace('/start agent_', '');
      return await handleAgentClaim(chatId, userId, agentCode);
    }

    // Handle /start without params
    if (text === '/start') {
      await sendTelegramMessage(chatId,
        '🎁 Welcome to AgentGift!\n\n' +
        'If someone gifted you an AI agent, use the claim link they sent you.\n\n' +
        'Want to gift an agent? Visit https://agentgift.vercel.app'
      );
      return NextResponse.json({ ok: true });
    }

    // Route message to the agent's NanoClaw instance
    return await routeToAgent(chatId, userId, text);
  } catch (err) {
    console.error('telegram webhook error:', err);
    return NextResponse.json({ ok: true }); // Always 200 to avoid Telegram retries
  }
}

async function handleAgentClaim(chatId: number, userId: number, agentCode: string) {
  const supabase = createServerClient();

  // Find the gift by the short ID prefix
  const { data: gifts } = await supabase
    .from('gifts')
    .select('*')
    .like('id', `${agentCode}%`)
    .in('status', ['active', 'claimed']);

  if (!gifts || gifts.length === 0) {
    await sendTelegramMessage(chatId, '❌ Agent not found. Make sure you used the correct link.');
    return NextResponse.json({ ok: true });
  }

  const gift = gifts[0];

  // Link Telegram user to this agent
  await supabase
    .from('gifts')
    .update({ telegram_chat_id: chatId.toString(), telegram_user_id: userId.toString() })
    .eq('id', gift.id);

  await sendTelegramMessage(chatId,
    `🤖 Your ${gift.persona_id || 'personal'} agent is live!\n\n` +
    `Gifted by ${gift.gifter_name}` +
    (gift.message ? `\n\n💬 "${gift.message}"` : '') +
    '\n\nJust start chatting. I\'m here to help.'
  );

  return NextResponse.json({ ok: true });
}

async function routeToAgent(chatId: number, userId: number, text: string) {
  const supabase = createServerClient();

  // Find which agent this chat belongs to
  const { data: gift } = await supabase
    .from('gifts')
    .select('*')
    .eq('telegram_chat_id', chatId.toString())
    .eq('status', 'active')
    .single();

  if (!gift) {
    await sendTelegramMessage(chatId,
      'I don\'t have an active agent for this chat. Use a claim link to get started!'
    );
    return NextResponse.json({ ok: true });
  }

  // Check usage limits
  const { data: usage } = await supabase
    .from('usage')
    .select('tokens_used, token_limit')
    .eq('gift_id', gift.id)
    .single();

  if (usage && usage.tokens_used >= usage.token_limit) {
    await sendTelegramMessage(chatId,
      '⚠️ Your agent has reached its token limit for this month. ' +
      'Visit agentgift.vercel.app to renew.'
    );
    return NextResponse.json({ ok: true });
  }

  // Forward to NanoClaw instance
  if (gift.railway_service_id) {
    try {
      // NanoClaw exposes a /chat endpoint
      const serviceUrl = `https://${gift.railway_service_id}.railway.app`;
      const agentRes = await fetch(`${serviceUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          chatId: chatId.toString(),
          userId: userId.toString(),
          giftId: gift.id,
        }),
      });

      const agentData = await agentRes.json();

      if (agentData.reply) {
        await sendTelegramMessage(chatId, agentData.reply);
      }

      // Track usage
      if (agentData.tokensUsed) {
        await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/usage/track`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${process.env.USAGE_API_SECRET}`,
          },
          body: JSON.stringify({
            giftId: gift.id,
            tokensUsed: agentData.tokensUsed,
          }),
        });
      }
    } catch (err) {
      console.error('agent route error:', err);
      await sendTelegramMessage(chatId,
        '😅 Your agent is temporarily unavailable. Please try again in a moment.'
      );
    }
  } else {
    await sendTelegramMessage(chatId,
      '🔄 Your agent is still being set up. Give it a minute and try again!'
    );
  }

  return NextResponse.json({ ok: true });
}

async function sendTelegramMessage(chatId: number, text: string) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  if (!botToken) return;

  await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: 'HTML',
    }),
  });
}
