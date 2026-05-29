#!/bin/bash
set -e

ELEVENLABS_API_KEY=$(jq -r '.. | objects | .ELEVENLABS_API_KEY? // empty' ~/.claude/settings.json | head -1)
VOICE_ID="EXAVITQu4vr4xnSDxMaL"
MODEL_ID="eleven_multilingual_v2"
OUT="/Users/s/drive/projects/personal/my-stdio/animations/studio/projects/widget-voice-attachments/audio/voiceover"
cd "$OUT"

NAMES=(
  "01-intro"
  "02-thesis"
  "03-listen"
  "04-speak"
  "05-understand"
  "06-punchline"
  "07-brand"
)
TEXTS=(
  "YourGPT AI Chatbot."
  "AI customer support — the way your customers actually want it."
  "An AI that can listen…"
  "…that can speak…"
  "…and understand your customers, better than ever."
  "Customer support — beyond just text."
  "YourGPT dot AI."
)

PREV_JSON='[]'
for i in "${!NAMES[@]}"; do
  NAME="${NAMES[$i]}"
  TEXT="${TEXTS[$i]}"
  PAYLOAD=$(jq -n --arg text "$TEXT" --arg model "$MODEL_ID" --argjson prev "$PREV_JSON" \
    '{text: $text, model_id: $model, previous_request_ids: $prev, voice_settings: {stability: 0.55, similarity_boost: 0.75, style: 0.0, use_speaker_boost: true}}')
  HEADERS_FILE="$OUT/.headers-$NAME.txt"
  HTTP_CODE=$(curl -s -w "%{http_code}" -o "$OUT/$NAME.mp3" -D "$HEADERS_FILE" \
    -X POST "https://api.elevenlabs.io/v1/text-to-speech/$VOICE_ID" \
    -H "xi-api-key: $ELEVENLABS_API_KEY" \
    -H "Content-Type: application/json" \
    -H "Accept: audio/mpeg" \
    -d "$PAYLOAD")
  if [ "$HTTP_CODE" != "200" ]; then
    echo "FAIL [$NAME] http=$HTTP_CODE"
    cat "$OUT/$NAME.mp3"
    exit 1
  fi
  REQ_ID=$(grep -i '^request-id:' "$HEADERS_FILE" | awk '{print $2}' | tr -d '\r\n')
  SIZE=$(stat -f%z "$OUT/$NAME.mp3" 2>/dev/null || stat -c%s "$OUT/$NAME.mp3")
  echo "OK [$NAME] req=$REQ_ID size=${SIZE}b"
  PREV_JSON=$(echo "$PREV_JSON" | jq --arg id "$REQ_ID" '. + [$id] | .[-3:]')
done
echo "---"
ls -la "$OUT"
