#!/usr/bin/env bash
# Build aplikasi di lokal, kirim hasilnya ke VPS, lalu jalankan ulang container.
# VPS hanya membuat image dari file jadi (tanpa compile).
#
# Pemakaian:
#   DEPLOY_HOST=user@ip-vps PUBLIC_URL=https://learn.dzulfikri.com [SSH_KEY=path/ke/key] ./scripts/deploy.sh
#
# Prasyarat di VPS: ~/projects/learn-rust/.env (lihat deploy/.env.example, chmod 600).
set -euo pipefail

: "${DEPLOY_HOST:?Isi DEPLOY_HOST, contoh user@1.2.3.4}"
: "${PUBLIC_URL:?Isi PUBLIC_URL, contoh https://learn.dzulfikri.com}"
REMOTE_DIR="${REMOTE_DIR:-projects/learn-rust}"
STAGE=.deploy
SSH_OPTS=(-o BatchMode=yes)
[[ -n "${SSH_KEY:-}" ]] && SSH_OPTS+=(-i "$SSH_KEY")

echo "▶ Build dengan URL publik $PUBLIC_URL"
BETTER_AUTH_URL="$PUBLIC_URL" pnpm build

echo "▶ Siapkan konteks image"
rm -rf "$STAGE"
mkdir -p "$STAGE"
cp -r .next/standalone "$STAGE/standalone"
# Next menyalin .env lokal ke standalone. Jangan pernah ikut terkirim.
rm -f "$STAGE"/standalone/.env*
cp -r .next/static "$STAGE/static"
cp -r public "$STAGE/public"
cp deploy/Dockerfile "$STAGE/Dockerfile"

echo "▶ Kirim dan build image di $DEPLOY_HOST"
tar -C "$STAGE" -czf - . | ssh "${SSH_OPTS[@]}" "$DEPLOY_HOST" "docker build -q -t learn-rust:latest -"
rm -rf "$STAGE"

echo "▶ Jalankan ulang container"
scp -q "${SSH_OPTS[@]}" deploy/compose.yaml "$DEPLOY_HOST:$REMOTE_DIR/compose.yaml"
ssh "${SSH_OPTS[@]}" "$DEPLOY_HOST" \
  "cd $REMOTE_DIR && docker compose up -d --force-recreate --wait && docker image prune -f >/dev/null"

echo "✓ Selesai: $PUBLIC_URL"
