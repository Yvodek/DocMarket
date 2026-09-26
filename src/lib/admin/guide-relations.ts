import { prisma } from "@/lib/prisma";
import { UserFacingError } from "@/lib/admin/errors";

export async function guideRelations(form: FormData, sectionId: string) {
  const platforms = [...new Set(form.getAll("platformIds").map(String))];
  const categories = [...new Set(form.getAll("categoryIds").map(String))];
  if (platforms.length > 100 || categories.length > 50) throw new UserFacingError("Too many linked items.");
  const [platformCount, categoryCount] = await Promise.all([
    prisma.platform.count({ where: { id: { in: platforms }, OR: [{ sectionId }, { categories: { some: { sectionId } } }] } }),
    prisma.guideCategory.count({ where: { id: { in: categories }, sectionId } }),
  ]);
  if (platformCount !== platforms.length || categoryCount !== categories.length) throw new UserFacingError("Select platforms and categories belonging to this guide's section.");
  return { platforms: platforms.map((id) => ({ id })), categories: categories.map((id) => ({ id })) };
}
