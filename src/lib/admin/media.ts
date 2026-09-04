import { prisma } from "@/lib/prisma";
import { getStorage } from "@/lib/storage";

export const MEDIA_PAGE_SIZE = 40;

export async function listMedia({
  folder,
  page = 1,
}: {
  folder?: string;
  page?: number;
}) {
  const storage = getStorage();
  const where = folder && folder !== "ALL" ? { folder } : {};

  const [rows, total, folders] = await Promise.all([
    prisma.mediaAsset.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (Math.max(1, page) - 1) * MEDIA_PAGE_SIZE,
      take: MEDIA_PAGE_SIZE,
    }),
    prisma.mediaAsset.count({ where }),
    prisma.mediaAsset.findMany({
      distinct: ["folder"],
      select: { folder: true },
    }),
  ]);

  return {
    assets: rows.map((a) => ({
      id: a.id,
      url: storage.publicUrl(a.key) ?? "",
      key: a.key,
      originalName: a.originalName,
      mimeType: a.mimeType,
      sizeBytes: a.sizeBytes,
      width: a.width,
      height: a.height,
      alt: a.alt,
      folder: a.folder,
      createdAt: a.createdAt.toISOString(),
    })),
    total,
    page: Math.max(1, page),
    totalPages: Math.max(1, Math.ceil(total / MEDIA_PAGE_SIZE)),
    folders: folders.map((f) => f.folder).filter(Boolean) as string[],
  };
}
