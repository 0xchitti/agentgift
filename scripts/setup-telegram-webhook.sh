#!/bin/bash
# Set up the Telegram bot webhook to point to our API
# Usage: ./scripts/setup-telegram-webhook.sh <BOT_TOKEN> <APP_URL>

BOT_TOKEN=$1
APP_URL=$2

if [ -z "$BOT_TOKEN" ] || [ -z "$APP_URL" ]; then
  echo "Usage: $0 <BOT_TOKEN> <APP_URL>"
  echo "Example: $0 123456:ABC-DEF https://agentgift.vercel.app"
  exit 1
fi

WEBHOOK_URL="${APP_URL}/api/telegram/webhook"

echo "Setting webhook to: $WEBHOOK_URL"

curl -s "https://api.telegram.org/bot${BOT_TOKEN}/setWebhook" \
  -d "url=${WEBHOOK_URL}" \
  -d "allowed_updates=[\"message\"]" | python3 -m json.tool

echo ""
echo "Verifying webhook..."
curl -s "https://api.telegram.org/bot${BOT_TOKEN}/getWebhookInfo" | python3 -m json.tool
