import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';
import { randomUUID } from 'crypto';
import DodoPayments from 'dodopayments';

function getDodo() {
  return new DodoPayments({
    bearerToken: process.env.DODO_PAYMENTS_API_KEY!,
    environment: (process.env.DODO_PAYMENTS_ENVIRONMENT || 'test_mode') as 'test_mode' | 'live_mode',
  });
}

export async function POST(req: NextRequest) {
  try {
    const { gifterName, gifterEmail, recipientContact, contactType, message } = await req.json();

    if (!gifterName || !gifterEmail || !recipientContact || !contactType) {
      return NextResponse.json({ error: 'missing fields' }, { status: 400 });
    }

    const claimToken = randomUUID();
    const supabase = createServerClient();

    // Create gift record in DB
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

    // Create Dodo payment
    const dodo = getDodo();
    const payment = await dodo.payments.create({
      billing: {
        city: 'N/A',
        country: 'US' as any,
        state: 'N/A',
        street: 'N/A',
        zipcode: '00000',
      },
      customer: {
        email: gifterEmail,
        name: gifterName,
      },
      product_cart: [
        {
          product_id: process.env.DODO_PRODUCT_ID!,
          quantity: 1,
        },
      ],
      payment_link: true,
      metadata: {
        gift_id: gift.id,
        claim_token: claimToken,
      },
      return_url: `${process.env.NEXT_PUBLIC_APP_URL}/gift/success?token=${claimToken}`,
    });

    // Save payment ID
    await supabase
      .from('gifts')
      .update({ stripe_session_id: payment.payment_id }) // reusing field for dodo payment ID
      .eq('id', gift.id);

    return NextResponse.json({ checkoutUrl: payment.payment_link });
  } catch (err) {
    console.error('gift error:', err);
    return NextResponse.json({ error: 'internal error' }, { status: 500 });
  }
}
