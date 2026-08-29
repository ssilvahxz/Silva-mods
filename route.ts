import { getSession, logActivity, logAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { saveUpload } from "@/lib/storage";
import { err, json } from "@/lib/api";
import { sanitizeText, slugify } from "@/lib/utils";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return err("Faça login", 401);
  const settings = await getSettings();
  if (!settings.userPublishEnabled && !["ADMIN", "OWNER", "MODERATOR"].includes(session.role)) {
    return err("Publicação de usuários está desativada");
  }

  const form = await req.formData();
  const name = sanitizeText(String(form.get("name") || ""), 80);
  const description = sanitizeText(String(form.get("description") || ""), 8000);
  const version = sanitizeText(String(form.get("version") || "1.0.0"), 20);
  const minecraftVersion = sanitizeText(String(form.get("minecraftVersion") || "Bedrock"), 40);
  const categoryId = String(form.get("categoryId") || "") || null;
  const tags = sanitizeText(String(form.get("tags") || ""), 200);
  const changelog = sanitizeText(String(form.get("changelog") || ""), 4000);
  const instructions = sanitizeText(String(form.get("instructions") || ""), 4000);
  if (!name || name.length < 3) return err("Nome obrigatório");
  if (!description) return err("Descrição obrigatória");

  let slug = slugify(name);
  const clash = await prisma.addon.findUnique({ where: { slug } });
  if (clash) slug = `${slug}-${Date.now().toString(36)}`;

  const staff = ["ADMIN", "OWNER", "MODERATOR"].includes(session.role);
  const cover = form.get("coverImage");
  const icon = form.get("icon");
  const mcaddon = form.get("fileMcaddon");
  const mcpack = form.get("fileMcpack");
  const zip = form.get("fileZip");

  let coverImage: string | null = null;
  let iconPath: string | null = null;
  let fileMcaddon: string | null = null;
  let fileMcpack: string | null = null;
  let fileZip: string | null = null;
  let sizeBytes = 0;

  if (cover instanceof File && cover.size) {
    const s = await saveUpload(cover, "image", settings.maxUploadBytes);
    coverImage = s.relative;
  }
  if (icon instanceof File && icon.size) {
    const s = await saveUpload(icon, "image", Math.min(settings.maxUploadBytes, 2 * 1024 * 1024));
    iconPath = s.relative;
  }
  if (mcaddon instanceof File && mcaddon.size) {
    const s = await saveUpload(mcaddon, "addon", settings.maxUploadBytes);
    fileMcaddon = s.relative;
    sizeBytes += s.size;
  }
  if (mcpack instanceof File && mcpack.size) {
    const s = await saveUpload(mcpack, "addon", settings.maxUploadBytes);
    fileMcpack = s.relative;
    sizeBytes += s.size;
  }
  if (zip instanceof File && zip.size) {
    const s = await saveUpload(zip, "addon", settings.maxUploadBytes);
    fileZip = s.relative;
    sizeBytes += s.size;
  }

  const addon = await prisma.addon.create({
    data: {
      slug,
      name,
      description,
      shortDescription: description.slice(0, 160),
      version,
      minecraftVersion,
      categoryId,
      tags: JSON.stringify(tags.split(",").map((t) => t.trim()).filter(Boolean)),
      changelog,
      instructions,
      coverImage,
      icon: iconPath,
      fileMcaddon,
      fileMcpack,
      fileZip,
      sizeBytes,
      authorId: session.id,
      authorDisplay: session.username,
      status: staff ? "APPROVED" : "PENDING",
      published: staff,
    },
  });

  await prisma.version.create({
    data: { addonId: addon.id, version, changelog, filePath: fileMcaddon || fileMcpack || fileZip, sizeBytes },
  });
  await logActivity(session.id, "PUBLISH_SUBMIT", addon.slug);
  await logAdmin(session.id, staff ? "ADDON_CREATE" : "ADDON_SUBMIT", addon.name);
  return json({ ok: true, slug: addon.slug, status: addon.status });
}
