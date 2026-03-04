import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';
import DodoPayments from 'dodopayments';

function getDodo() {
  return new DodoPayments({
    bearerToken: process.env.DODO_PAYMENTS_API_KEY!,
    environment: (process.env.DODO_PAYMENTS_ENVIRONMENT || 'test_mode') as 'test_mode' | 'live_mode',
  });
}

export async function POST(req: NextRequest) {
  try {
    const payload = await req.json();
    const webhookKey = process.env.DODO_PAYMENTS_WEBHOOK_KEY;

    // Verify webhook signature if key is set
    if (webhookKey) {
      const signature = req.headers.get('x-dodo-signature') || req.headers.get('webhook-signature') || '';
      // TODO: verify signature with webhookKey
    }

    const supabase = createServerClient();

    switch (payload.event) {
      case 'payment.succeeded':
      case 'payment_succeeded': {
        const metadata = payload.data?.metadata || payload.metadata || {};
        const { gift_id, claim_token } = metadata;

        if (gift_id) {
          // Mark gift as paid
          await supabase
            .from('gifts')
            .update({ status: 'paid' })
            .eq('id', gift_id);

          // Create usage record
          await supabase
            .from('usage')
            .insert({
              gift_id,
              tokens_used: 0,
              token_limit: 500000,
              messages_sent: 0,
            });

          // Send notification to recipient
          const { data: gift } = await supabase
            .from('gifts')
            .select('*')
            .eq('id', gift_id)
            .single();

          if (gift) {
            try {
              await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/notify`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  recipientContact: gift.recipient_contact,
                  contactType: gift.contact_type,
                  gifterName: gift.gifter_name,
                  claimToken: claim_token,
                  message: gift.message,
                }),
              });
            } catch (err) {
              console.error('notify error:', err);
            }
          }

          console.log(`Gift ${gift_id} paid via Dodo. Claim: /claim/${claim_token}`);
        }
        break;
      }

      case 'payment.failed':
      case 'payment_failed': {
        const metadata = payload.data?.metadata || payload.metadata || {};
        if (metadata.gift_id) {
          console.log(`Payment failed for gift ${metadata.gift_id}`);
        }
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error('dodo webhook error:', err);
    return NextResponse.json({ error: 'webhook error' }, { status: 500 });
  }
}
