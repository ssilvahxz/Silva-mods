# SILVA ADDONS

Plataforma para publicar, organizar e disponibilizar add-ons de Minecraft Bedrock.

## Stack
- Next.js (App Router) + TypeScript
- Prisma + SQLite
- Sessões JWT em cookie httpOnly
- Uploads em data/uploads
- Tailwind CSS

## Configuração
```
cp .env.example .env
# Edite AUTH_SECRET e ADMIN_PASSWORD
npm install
npm run setup
npm run dev
```

Conta OWNER padrão: lorielsilvadosreis014@gmail.com

Se ADMIN_PASSWORD nao for definida, o seed gera uma senha em .admin-password (nao versionar).

## Variaveis
DATABASE_URL, AUTH_SECRET, APP_URL, ADMIN_EMAIL, ADMIN_USERNAME, ADMIN_PASSWORD, MAX_UPLOAD_BYTES, SMTP_*

## Seguranca
Senhas com bcrypt, permissoes no backend, validacao de upload, rate limit, arquivos de add-on so pelo endpoint de download.
