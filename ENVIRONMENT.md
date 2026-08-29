# Variáveis de ambiente — SILVA ADDONS

Copie `.env.example` para `.env` antes de subir o site.

## Obrigatórias

- `DATABASE_URL` — SQLite local, exemplo: `file:./dev.db`
- `AUTH_SECRET` — string longa e aleatória para assinar cookies de sessão
- `APP_URL` — URL pública, exemplo: `https://seusite.com`

## Conta OWNER (seed)

- `ADMIN_EMAIL` — padrão `lorielsilvadosreis014@gmail.com`
- `ADMIN_USERNAME` — padrão `silvaowner`
- `ADMIN_PASSWORD` — senha inicial. Nunca coloque essa senha no código-fonte.

Se `ADMIN_PASSWORD` estiver vazia, `npm run db:seed` gera uma senha e grava em `.admin-password` (arquivo no `.gitignore`).

## Upload

- `MAX_UPLOAD_BYTES` — limite em bytes (padrão 52428800 = 50MB)

## E-mail (opcional)

- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASS`
- `SMTP_FROM`

Sem SMTP, a recuperação de senha gera token internamente. Em desenvolvimento o link aparece na resposta da API e no log do servidor.
