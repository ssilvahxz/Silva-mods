import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.APP_URL || "http://localhost:3000";
  let addons: { slug: string; updatedAt: Date }[] = [];
  try {
    addons = await prisma.addon.findMany({
      where: { published: true, status: "APPROVED" },
      select: { slug: true, updatedAt: true },
    });
  } catch {}
  return [
    { url: base, changeFrequency: "daily", priority: 1 },
    { url: `${base}/addons`, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/install`, changeFrequency: "monthly", priority: 0.5 },
    ...addons.map((a) => ({
      url: `${base}/addon/${a.slug}`,
      lastModified: a.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
