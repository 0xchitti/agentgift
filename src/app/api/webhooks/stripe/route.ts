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
      await supabase
        .from('gifts')
        .update({ status: 'paid' })
        .eq('id', gift_id);

      console.log(`Gift ${gift_id} paid. Claim link: /claim/${claim_token}`);
    }
  }

  return NextResponse.json({ received: true });
}
