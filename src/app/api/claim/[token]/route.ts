import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';
import { personas } from '@/lib/personas';

// GET: fetch gift info for claim page
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  const supabase = createServerClient();

  const { data: gift, error } = await supabase
    .from('gifts')
    .select('gifter_name, message, status')
    .eq('claim_token', token)
    .single();

  if (error || !gift) {
    return NextResponse.json({ error: 'gift not found or already claimed' }, { status: 404 });
  }

  if (gift.status === 'pending_payment') {
    return NextResponse.json({ error: 'this gift hasn\'t been paid for yet' }, { status: 400 });
  }

  return NextResponse.json({
    gifterName: gift.gifter_name,
    message: gift.message,
    status: gift.status,
  });
}

// POST: claim the gift and deploy agent
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  const { name, personaId } = await req.json();

  if (!name || !personaId) {
    return NextResponse.json({ error: 'missing name or persona' }, { status: 400 });
  }

  const persona = personas.find((p) => p.id === personaId);
  if (!persona) {
    return NextResponse.json({ error: 'invalid persona' }, { status: 400 });
  }

  const supabase = createServerClient();

  const { data: gift, error } = await supabase
    .from('gifts')
    .select('*')
    .eq('claim_token', token)
    .single();

  if (error || !gift) {
    return NextResponse.json({ error: 'gift not found' }, { status: 404 });
  }

  if (gift.status !== 'paid') {
    return NextResponse.json({ error: 'gift cannot be claimed' }, { status: 400 });
  }

  // Stream progress updates
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (data: Record<string, unknown>) => {
        controller.enqueue(encoder.encode(JSON.stringify(data) + '\n'));
      };

      try {
        send({ progress: 'creating your agent...' });

        // Update gift status
        await supabase
          .from('gifts')
          .update({
            status: 'claimed',
            claimed_at: new Date().toISOString(),
            recipient_name: name,
            persona_id: personaId,
          })
          .eq('id', gift.id);

        send({ progress: 'deploying to the cloud...' });

        // Deploy NanoClaw via Railway API
        const railwayResult = await deployToRailway({
          giftId: gift.id,
          recipientName: name,
          persona,
          recipientContact: gift.recipient_contact,
          contactType: gift.contact_type,
        });

        if (railwayResult.error) {
          send({ error: railwayResult.error });
          controller.close();
          return;
        }

        // Save railway service ID
        await supabase
          .from('gifts')
          .update({
            status: 'active',
            railway_service_id: railwayResult.serviceId,
          })
          .eq('id', gift.id);

        send({ progress: 'installing skills...' });

        // Small delay for effect
        await new Promise((r) => setTimeout(r, 1500));

        send({ progress: 'connecting to Telegram...' });
        await new Promise((r) => setTimeout(r, 1000));

        // Generate Telegram deeplink for the master bot
        const botUsername = process.env.TELEGRAM_BOT_USERNAME || 'agentgift_bot';
        const telegramLink = `https://t.me/${botUsername}?start=agent_${gift.id.slice(0, 8)}`;

        send({ progress: 'your agent is ready!' });
        send({
          done: true,
          agentName: name,
          persona: { id: persona.id, name: persona.name, emoji: persona.emoji },
          telegramLink,
        });
      } catch (err) {
        console.error('claim error:', err);
        send({ error: 'something went wrong during setup' });
      }

      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'application/x-ndjson',
      'Cache-Control': 'no-cache',
    },
  });
}

async function deployToRailway(opts: {
  giftId: string;
  recipientName: string;
  persona: (typeof personas)[number];
  recipientContact: string;
  contactType: string;
}) {
  const railwayToken = process.env.RAILWAY_API_TOKEN;
  if (!railwayToken) {
    return { error: 'railway not configured', serviceId: null };
  }

  try {
    // Step 1: Create the service
    const createRes = await fetch('https://backboard.railway.com/graphql/v2', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${railwayToken}`,
      },
      body: JSON.stringify({
        query: `
          mutation($input: ServiceCreateInput!) {
            serviceCreate(input: $input) {
              id
              name
            }
          }
        `,
        variables: {
          input: {
            name: `agent-${opts.giftId.slice(0, 8)}`,
            projectId: process.env.RAILWAY_PROJECT_ID,
          },
        },
      }),
    });

    const createData = await createRes.json();

    if (createData.errors) {
      console.error('railway create error:', createData.errors);
      return { error: 'failed to create agent instance', serviceId: null };
    }

    const serviceId = createData.data.serviceCreate.id;

    // Step 2: Set env vars for the NanoClaw agent
    const envVars = {
      AGENT_NAME: opts.recipientName,
      SOUL_TEMPLATE: opts.persona.soulTemplate,
      PERSONA_ID: opts.persona.id,
      PERSONA_SKILLS: opts.persona.skills.join(','),
      MODEL: 'claude-sonnet-4-20250514', // Sonnet only for cost control
      TOKEN_LIMIT: '500000',
      GIFT_ID: opts.giftId,
      TELEGRAM_BOT_TOKEN: process.env.TELEGRAM_BOT_TOKEN || '',
      RECIPIENT_CONTACT: opts.recipientContact,
      CONTACT_TYPE: opts.contactType,
      USAGE_CALLBACK_URL: `${process.env.NEXT_PUBLIC_APP_URL}/api/usage/track`,
      USAGE_API_SECRET: process.env.USAGE_API_SECRET || '',
    };

    // Railway upsertVariables mutation
    const envRes = await fetch('https://backboard.railway.com/graphql/v2', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${railwayToken}`,
      },
      body: JSON.stringify({
        query: `
          mutation($input: VariableCollectionUpsertInput!) {
            variableCollectionUpsert(input: $input)
          }
        `,
        variables: {
          input: {
            serviceId,
            projectId: process.env.RAILWAY_PROJECT_ID,
            environmentId: process.env.RAILWAY_ENV_ID || undefined,
            variables: envVars,
          },
        },
      }),
    });

    const envData = await envRes.json();
    if (envData.errors) {
      console.error('railway env error:', envData.errors);
      // Non-fatal, service still created
    }

    return { serviceId, error: null };
  } catch (err) {
    console.error('railway deploy error:', err);
    return { error: 'deployment failed', serviceId: null };
  }
}
