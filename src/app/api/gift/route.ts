import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createServerClient } from '@/lib/supabase';
import { randomUUID } from 'crypto';

function getStripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY!);
}

export async function POST(req: NextRequest) {
  try {
    const { gifterName, gifterEmail, recipientContact, contactType, message } = await req.json();

    if (!gifterName || !gifterEmail || !recipientContact || !contactType) {
      return NextResponse.json({ error: 'missing fields' }, { status: 400 });
    }

    const claimToken = randomUUID();
    const supabase = createServerClient();

    const { data: gift, error: dbError } = await supabase
      .from('gifts')
      .insert({
        gifter_name: gifterName,
        gifter_email: gifterEmail,
        recipient_contact: recipientContact,
        contact_type: contactType,
        message: message || null,
        status: 'pending_payment',
        claim_token: claimToken,
      })
      .select()
      .single();

    if (dbError) {
      console.error('db error:', dbError);
      return NextResponse.json({ error: 'failed to create gift' }, { status: 500 });
    }

    const stripe = getStripe();
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'AI Agent Gift — First Month',
              description: `Personal AI agent for ${recipientContact}`,
            },
            unit_amount: 2500,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/gift/success?token=${claimToken}`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}`,
      customer_email: gifterEmail,
      metadata: {
        gift_id: gift.id,
        claim_token: claimToken,
      },
    });

    await supabase
      .from('gifts')
      .update({ stripe_session_id: session.id })
      .eq('id', gift.id);

    return NextResponse.json({ checkoutUrl: session.url });
  } catch (err) {
    console.error('gift error:', err);
    return NextResponse.json({ error: 'internal error' }, { status: 500 });
  }
}
