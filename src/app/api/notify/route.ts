import { NextRequest, NextResponse } from 'next/server';

// Send claim link to recipient via email (Resend) or Telegram
export async function POST(req: NextRequest) {
  try {
    const { recipientContact, contactType, gifterName, claimToken, message } = await req.json();

    const claimUrl = `${process.env.NEXT_PUBLIC_APP_URL}/claim/${claimToken}`;

    if (contactType === 'email') {
      await sendEmail(recipientContact, gifterName, claimUrl, message);
    } else if (contactType === 'telegram') {
      await sendTelegram(recipientContact, gifterName, claimUrl, message);
    }

    return NextResponse.json({ sent: true });
  } catch (err) {
    console.error('notify error:', err);
    return NextResponse.json({ error: 'failed to notify' }, { status: 500 });
  }
}

async function sendEmail(to: string, gifterName: string, claimUrl: string, message?: string) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
    },
    body: JSON.stringify({
      from: 'AgentGift <gift@agentgift.ai>',
      to,
      subject: `${gifterName} gifted you a personal AI agent!`,
      html: `
        <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 40px 20px;">
          <h1 style="font-size: 24px;">🎁 You got an AI agent!</h1>
          <p><strong>${gifterName}</strong> gifted you a personal AI agent.</p>
          ${message ? `<p style="color: #666; font-style: italic;">"${message}"</p>` : ''}
          <p>Claim it, pick a persona, and it's live in 2 minutes:</p>
          <a href="${claimUrl}" style="display: inline-block; background: #000; color: #fff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600;">
            Claim your agent
          </a>
          <p style="color: #999; font-size: 12px; margin-top: 32px;">First month is covered. After that it's $25/mo.</p>
        </div>
      `,
    }),
  });

  if (!res.ok) {
    console.error('resend error:', await res.text());
  }
}

async function sendTelegram(username: string, gifterName: string, claimUrl: string, message?: string) {
  // Remove @ prefix if present
  const cleanUsername = username.replace(/^@/, '');

  // Note: Telegram Bot API can't initiate DMs by username alone.
  // The bot needs the user's chat_id. For MVP, we send via deeplink.
  // The claim link itself IS the notification - gifter shares it manually.
  // TODO: When user interacts with bot first (e.g. /start), we can store chat_id
  // and send proactive messages.

  console.log(`Telegram notification queued for @${cleanUsername}: ${claimUrl}`);
  // For now, the gifter shares the link. Future: bot deeplink flow.
}
