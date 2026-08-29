#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

if [ ! -f .env ]; then
  cp .env.example .env
  echo "Arquivo .env criado a partir de .env.example"
  echo "Edite AUTH_SECRET e ADMIN_PASSWORD antes de usar em produção."
fi

npm install
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts

echo
echo "Pronto. Inicie com: npm run dev"
echo "Conta OWNER: valor de ADMIN_EMAIL no .env"
echo "Se ADMIN_PASSWORD estiver vazia, veja .admin-password"
