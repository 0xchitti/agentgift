# AgentGift 🎁

Gift a personal AI agent to anyone. Pay $25, they claim it, pick a persona, and it's live on Telegram in 2 minutes.

## How it works

1. **Gifter** lands on site, enters friend's Telegram/email, pays $25 via Stripe
2. **Recipient** gets a claim link, picks a name + persona (Builder, Trader, Creator, etc.)
3. **Agent deploys** on Railway (NanoClaw), pre-loaded with persona skills
4. **First month covered**, then $25/mo to keep it running

## Architecture

```
┌─────────────┐     ┌──────────┐     ┌───────────┐
│  Next.js UI  │────▶│  Stripe  │────▶│  Webhook  │
└─────────────┘     └──────────┘     └─────┬─────┘
                                           │
                                    ┌──────▼──────┐
                                    │  Supabase   │
                                    │  (gifts +   │
                                    │   usage)    │
                                    └──────┬──────┘
                                           │
                              ┌────────────▼────────────┐
                              │  Claim → Deploy Agent   │
                              │  (Railway / NanoClaw)   │
                              └────────────┬────────────┘
                                           │
                                    ┌──────▼──────┐
                                    │  Telegram   │
                                    │  Master Bot │
                                    └─────────────┘
```

## Stack

- **Frontend:** Next.js 16 + Tailwind CSS 4
- **Payments:** Stripe (one-time checkout, $25)
- **Database:** Supabase (gifts table + usage tracking)
- **Agent runtime:** NanoClaw on Railway (one service per agent)
- **Notifications:** Resend (email) + Telegram Bot API
- **Model:** Claude Sonnet (locked for cost control)

## API Routes

| Route | Method | Description |
|-------|--------|-------------|
| `/api/gift` | POST | Create gift + Stripe checkout session |
| `/api/webhooks/stripe` | POST | Handle payment confirmation |
| `/api/claim/[token]` | GET | Fetch gift info for claim page |
| `/api/claim/[token]` | POST | Claim gift + deploy agent |
| `/api/notify` | POST | Send claim link via email/Telegram |
| `/api/usage/track` | POST | Track token usage (called by agent) |
| `/api/usage/[giftId]` | GET | Check remaining tokens |
| `/api/agents/[giftId]` | GET | Agent status + usage stats |

## Setup

```bash
# Install
npm install

# Copy env vars
cp .env.example .env.local
# Fill in all values

# Run Supabase migrations
# Copy supabase-schema.sql into your Supabase SQL editor

# Dev
npm run dev

# Stripe webhook (local dev)
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

## Env vars

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key |
| `STRIPE_SECRET_KEY` | Stripe secret key |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |
| `NEXT_PUBLIC_APP_URL` | App URL (e.g. https://agentgift.ai) |
| `RAILWAY_API_TOKEN` | Railway API token for deploys |
| `RAILWAY_PROJECT_ID` | Railway project ID |
| `RAILWAY_ENV_ID` | Railway environment ID (optional) |
| `RESEND_API_KEY` | Resend API key for emails |
| `TELEGRAM_BOT_TOKEN` | Master Telegram bot token |
| `USAGE_API_SECRET` | Secret for usage tracking API auth |

## Personas

| Persona | Skills |
|---------|--------|
| 🛠️ Builder | coding, github, deployment, docker |
| 📈 Trader | market data, portfolio, alerts, research |
| 🎨 Creator | twitter, content writing, scheduling |
| ✏️ Designer | figma, design review, assets |
| 🚀 Founder | email, calendar, docs, coding, research |
| 💻 Developer | coding, github, docker, deployment, tmux |

## Token limits

Each agent gets 500k tokens/month (~$1.50 of Sonnet usage). Usage is tracked per-agent and reported via the `/api/usage` endpoints. When the limit is hit, the agent is paused until renewal.

## License

MIT
