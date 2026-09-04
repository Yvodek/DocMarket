import { prisma } from "@/lib/prisma";

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "") // strip combining diacritics
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")
    .slice(0, 80);
}

export type SluggableModel =
  | "guide"
  | "platform"
  | "resource"
  | "class"
  | "instructor"
  | "section"
  | "guideCategory"
  | "tag";

async function slugExists(
  model: SluggableModel,
  slug: string,
  exceptId?: string
): Promise<boolean> {
  const where = { slug, ...(exceptId ? { id: { not: exceptId } } : {}) };
  const args = { where, select: { id: true } } as const;
  const row = await (
    {
      guide: () => prisma.guide.findFirst(args),
      platform: () => prisma.platform.findFirst(args),
      resource: () => prisma.resource.findFirst(args),
      class: () => prisma.class.findFirst(args),
      instructor: () => prisma.instructor.findFirst(args),
      section: () => prisma.section.findFirst(args),
      guideCategory: () => prisma.guideCategory.findFirst(args),
      tag: () => prisma.tag.findFirst(args),
    } as const
  )[model]();
  return Boolean(row);
}

export async function uniqueSlug(
  model: SluggableModel,
  desired: string,
  exceptId?: string
): Promise<string> {
  const base = slugify(desired) || model;
  let candidate = base;
  let n = 2;
  while (await slugExists(model, candidate, exceptId)) {
    candidate = `${base}-${n++}`;
    if (n > 200) {
      candidate = `${base}-${Date.now().toString(36)}`;
      break;
    }
  }
  return candidate;
}
