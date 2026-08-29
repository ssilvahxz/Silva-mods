import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { writeFileSync, mkdirSync } from "fs";
import { randomBytes } from "crypto";
import path from "path";

const prisma = new PrismaClient();

const CATEGORIES = [
  { name: "Poderes", slug: "poderes", icon: "⚡", sortOrder: 1 },
  { name: "Sobrevivência", slug: "sobrevivencia", icon: "🛡️", sortOrder: 2 },
  { name: "Administração", slug: "administracao", icon: "👑", sortOrder: 3 },
  { name: "Mobs", slug: "mobs", icon: "🧟", sortOrder: 4 },
  { name: "Aventura", slug: "aventura", icon: "🗺️", sortOrder: 5 },
  { name: "Utilidades", slug: "utilidades", icon: "🔧", sortOrder: 6 },
  { name: "Gameplay", slug: "gameplay", icon: "🎮", sortOrder: 7 },
  { name: "Outros", slug: "outros", icon: "✨", sortOrder: 8 },
];

async function main() {
  for (const c of CATEGORIES) {
    await prisma.category.upsert({ where: { slug: c.slug }, update: c, create: c });
  }

  const email = process.env.ADMIN_EMAIL || "lorielsilvadosreis014@gmail.com";
  const username = process.env.ADMIN_USERNAME || "silvaowner";
  let password = process.env.ADMIN_PASSWORD || "";
  if (!password) {
    password = randomBytes(12).toString("base64url");
    const out = path.join(process.cwd(), ".admin-password");
    writeFileSync(out, `email=${email}\nusername=${username}\npassword=${password}\n`, "utf8");
    console.log("Senha inicial do OWNER gerada em .admin-password (não versionar este arquivo).");
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (!existing) {
    await prisma.user.create({
      data: {
        email,
        username,
        passwordHash: await bcrypt.hash(password, 12),
        role: "OWNER",
        status: "ACTIVE",
      },
    });
    console.log("Conta OWNER criada:", email);
  } else if (existing.role !== "OWNER") {
    await prisma.user.update({ where: { email }, data: { role: "OWNER" } });
    console.log("Conta existente promovida a OWNER:", email);
  }

  const owner = await prisma.user.findUnique({ where: { email } });
  const poderes = await prisma.category.findUnique({ where: { slug: "poderes" } });

  if (owner && poderes) {
    const slug = "flash-mode";
    const found = await prisma.addon.findUnique({ where: { slug } });
    if (!found) {
      mkdirSync(path.join(process.cwd(), "data", "uploads", "addons"), { recursive: true });
      // ZIP mínimo válido (PK header) para demonstrar download
      const zipName = "flash-mode-demo.zip";
      const rel = `addons/${zipName}`;
      const zipPath = path.join(process.cwd(), "data", "uploads", rel);
      writeFileSync(
        zipPath,
        Buffer.from("504b030414000000000000000000000000000000000000000000000000000000", "hex")
      );
      await prisma.addon.create({
        data: {
          slug,
          name: "Flash Mode",
          description: "Add-on de velocidade inspirado no Flash para Minecraft Bedrock.",
          shortDescription: "Corra pelo mundo no estilo Flash.",
          version: "1.0.0",
          minecraftVersion: "Bedrock",
          tags: JSON.stringify(["flash", "velocidade", "poderes"]),
          features: JSON.stringify(["Dash de velocidade", "Trilha luminosa", "Compatível com Bedrock"]),
          changelog: "1.0.0 — Lançamento inicial.",
          instructions: "Baixe o arquivo e abra com o Minecraft Bedrock para importar. Ative o pack no mundo.",
          published: true,
          featured: true,
          status: "APPROVED",
          authorId: owner.id,
          authorDisplay: "SILVA",
          categoryId: poderes.id,
          fileZip: rel,
          sizeBytes: 32,
        },
      });
    }
  }

  const defaults: Record<string, string> = {
    siteName: "SILVA ADDONS",
    description: "Encontre, baixe e compartilhe add-ons incríveis para Minecraft Bedrock.",
    requireLoginDownload: "false",
    commentsEnabled: "true",
    userPublishEnabled: "true",
    maintenance: "false",
    maxUploadBytes: String(50 * 1024 * 1024),
  };
  for (const [key, value] of Object.entries(defaults)) {
    await prisma.setting.upsert({ where: { key }, update: {}, create: { key, value } });
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
