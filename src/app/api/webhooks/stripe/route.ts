import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createServerClient } from '@/lib/supabase';

function getStripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY!);
}

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get('stripe-signature')!;

  const stripe = getStripe();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err) {
    console.error('webhook sig error:', err);
    return NextResponse.json({ error: 'invalid signature' }, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    const { gift_id, claim_token } = session.metadata || {};

    if (gift_id) {
      const supabase = createServerClient();

      // Mark gift as paid
      await supabase
        .from('gifts')
        .update({ status: 'paid' })
        .eq('id', gift_id);

      // Create usage record for this gift
      await supabase
        .from('usage')
        .insert({
          gift_id,
          tokens_used: 0,
          token_limit: 500000, // configurable: ~$1.50 of Sonnet tokens
          messages_sent: 0,
        });

      // Fetch gift details for notification
      const { data: gift } = await supabase
        .from('gifts')
        .select('*')
        .eq('id', gift_id)
        .single();

      if (gift) {
        // Send notification to recipient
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
          // Don't fail the webhook if notification fails
        }
      }

      console.log(`Gift ${gift_id} paid. Claim link: /claim/${claim_token}`);
    }
  }

  return NextResponse.json({ received: true });
}
