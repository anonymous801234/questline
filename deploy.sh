#!/usr/bin/env bash
# Questline → Zo deploy script
#
# Usage:
#   1. Fill in your Zo SSH details below (or pass as env vars)
#   2. chmod +x deploy.sh
#   3. ./deploy.sh
#
# This will:
#   - rsync the project to your Zo (excluding node_modules + dist)
#   - npm install + npm run build on the Zo
#   - Print the command to start the preview server
#
# After this runs once successfully, register a Zo "user service" pointing
# to the start command so it runs persistently with HTTPS + auto-restart.

set -e

# ===== CONFIG — fill these in or export them in your shell =====
ZO_HOST="${ZO_HOST:-yourhandle.zo.computer}"   # your Zo SSH host
ZO_PORT="${ZO_PORT:-2222}"                      # SSH port you set up
ZO_USER="${ZO_USER:-root}"                      # usually root
ZO_PATH="${ZO_PATH:-/root/questline}"           # where the app lives on Zo
# ===============================================================

if [[ "$ZO_HOST" == "yourhandle.zo.computer" ]]; then
  echo "❌ Edit deploy.sh and set ZO_HOST (or export it). Aborting."
  exit 1
fi

echo "📦 Syncing source to ${ZO_USER}@${ZO_HOST}:${ZO_PATH} (port ${ZO_PORT})..."

# Make sure the target dir exists
ssh -p "$ZO_PORT" "${ZO_USER}@${ZO_HOST}" "mkdir -p '${ZO_PATH}'"

# Sync everything except node_modules / dist / .git
rsync -avz --delete \
  --exclude 'node_modules' \
  --exclude 'dist' \
  --exclude '.git' \
  --exclude '.DS_Store' \
  -e "ssh -p ${ZO_PORT}" \
  ./ "${ZO_USER}@${ZO_HOST}:${ZO_PATH}/"

echo ""
echo "🔧 Installing + building on Zo..."
ssh -p "$ZO_PORT" "${ZO_USER}@${ZO_HOST}" "cd '${ZO_PATH}' && npm install && npm run build"

echo ""
echo "✅ Deployed to ${ZO_HOST}:${ZO_PATH}"
echo ""
echo "▶︎ To run a one-off preview (port 4173):"
echo "   ssh -p ${ZO_PORT} ${ZO_USER}@${ZO_HOST} 'cd ${ZO_PATH} && npm run preview'"
echo ""
echo "▶︎ To run as a PERSISTENT Zo service (recommended):"
echo "   In the Zo app or CLI, register a user service:"
echo "     name:    questline"
echo "     command: npm run preview --prefix ${ZO_PATH}"
echo "     port:    4173"
echo "   Then attach a custom domain via Zo's Custom Domains panel."
echo ""
echo "📚 Docs:"
echo "   https://docs.zocomputer.com/sites"
echo "   https://docs.zocomputer.com/tools/register-user-service"
echo "   https://docs.zocomputer.com/custom-domains"
