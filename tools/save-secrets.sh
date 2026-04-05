#!/bin/bash
# Save API secrets to local files (gitignored, never committed)

save_secret() {
  local name="$1"
  local file="$2"

  if [ -f "$file" ]; then
    echo "⏭  $file already exists, skipping. Delete it first to re-save."
    return
  fi

  echo ""
  echo "Paste your $name, then press Enter:"
  read -s VALUE

  if [ -z "$VALUE" ]; then
    echo "❌ No value provided, skipping $name."
    return
  fi

  echo "$VALUE" > "$file"
  chmod 600 "$file"
  echo "✅ $name saved to $file"
}

# Ensure files are gitignored
for f in .telegram-bot-token .google-api-key gsc-credentials.json; do
  if ! grep -q "$f" .gitignore 2>/dev/null; then
    echo "$f" >> .gitignore
  fi
done
echo "✅ All secret files added to .gitignore"

save_secret "Telegram Bot Token" ".telegram-bot-token"
save_secret "Google API Key (PageSpeed + GSC)" ".google-api-key"

echo ""
echo "--- Testing connections ---"

# Test Telegram
if [ -f .telegram-bot-token ]; then
  TOKEN=$(cat .telegram-bot-token)
  RESULT=$(curl -s "https://api.telegram.org/bot${TOKEN}/getMe")
  if echo "$RESULT" | grep -q '"ok":true'; then
    echo "✅ Telegram bot connected"
  else
    echo "❌ Telegram token invalid"
  fi
fi

# Test Google API Key (PageSpeed)
if [ -f .google-api-key ]; then
  KEY=$(cat .google-api-key)
  RESULT=$(curl -s -o /dev/null -w "%{http_code}" "https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=https://example.com&key=${KEY}&category=seo&strategy=mobile")
  if [ "$RESULT" = "200" ]; then
    echo "✅ Google API key works (PageSpeed)"
  else
    echo "❌ Google API key failed (HTTP $RESULT)"
  fi
fi

echo ""
echo "Done! Files saved:"
ls -la .telegram-bot-token .google-api-key 2>/dev/null
