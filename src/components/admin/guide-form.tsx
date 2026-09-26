"use client";

import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Banner,
  Card,
  Field,
  Input,
  Select,
  Textarea,
  SubmitButton,
} from "@/components/admin/ui";
import { ImageField } from "@/components/admin/image-field";
import { MarkdownField } from "@/components/admin/markdown-field";
import { FaqField } from "@/components/admin/faq-field";
import { useToast } from "@/components/admin/toast";
import type { ActionResult } from "@/lib/admin/form";

import { GuideExtras } from "./guide-extras";

type Ref = { id: string; name: string };
type ScopedRef = { id: string; name: string; sectionId: string | null; categories?: { sectionId: string | null }[] };

export type GuideInitial = {
  guideTypeId?: string | null; preparationTips?: string; videoUrl?: string; relatedLinks?: unknown;
  title: string;
  slug: string;
  sectionId: string;
  categoryId: string | null;
  platformId: string | null;
  platformIds?: string[];
  categoryIds?: string[];
  shortDescription: string;
  content: string;
  featuredImageUrl: string;
  authorName: string;
  difficulty: string;
  readingMinutes: string;
  displayOrder: string;
  isPaid: boolean;
  featured: boolean;
  tags: string;
  keywords: string;
  faq: string;
  canonicalUrl: string;
  scheduledFor: string;
  seoTitle: string;
  seoDescription: string;
  related: { id: string; title: string }[];
};

const DIFFICULTIES = ["BEGINNER", "INTERMEDIATE", "ADVANCED"];

const EMPTY: GuideInitial = {
  title: "",
  slug: "",
  sectionId: "",
  categoryId: null,
  platformId: null,
  shortDescription: "",
  content: "",
  featuredImageUrl: "",
  authorName: "",
  difficulty: "BEGINNER",
  readingMinutes: "",
  displayOrder: "0",
  isPaid: false,
  featured: false,
  tags: "",
  keywords: "",
  faq: "",
  canonicalUrl: "",
  scheduledFor: "",
  seoTitle: "",
  seoDescription: "",
  related: [],
};

export function GuideForm({
  mode,
  action,
  initial,
  sections,
  categories,
  platforms,
  allGuides, guideTypes = [], defaultPlatformId, defaultSectionId,
}: {
  mode: "create" | "edit";
  action: (
    prev: ActionResult | undefined,
    formData: FormData
  ) => Promise<ActionResult>;
  initial?: GuideInitial;
  guideTypes?: {id:string;name:string}[]; defaultPlatformId?:string; defaultSectionId?:string;
  sections: Ref[];
  categories: ScopedRef[];
  platforms: ScopedRef[];
  allGuides: { id: string; title: string }[];
}) {
  const router = useRouter();
  const toast = useToast();
  const data = initial ?? {...EMPTY, platformId:defaultPlatformId||null, sectionId:defaultSectionId||""};
  const [state, formAction] = useActionState(action, undefined);
  const handled = useRef<unknown>(null);

  const [sectionId, setSectionId] = useState(
    data.sectionId || sections[0]?.id || ""
  );

  useEffect(() => {
    if (state && state !== handled.current) {
      handled.current = state;
      toast.fromResult(state);
      if (state.ok) router.refresh();
    }
  }, [state, toast, router]);

  const fe = state && !state.ok ? state.fieldErrors : undefined;

  const visibleCategories = useMemo(
    () => categories.filter((c) => !c.sectionId || c.sectionId === sectionId),
    [categories, sectionId]
  );
  const visiblePlatforms = useMemo(
    () => platforms.filter((p) => p.sectionId === sectionId),
    [platforms, sectionId]
  );
  const additionalPlatforms = platforms.filter((p) => p.sectionId === sectionId || p.categories?.some((c) => c.sectionId === sectionId));

  const relatedIds = new Set(data.related.map((r) => r.id));

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <Banner result={state} />

      <Card className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold text-ink">Basics</h2>
        <Field label="Title" htmlFor="title" required error={fe?.title}>
          <Input id="title" name="title" defaultValue={data.title} required maxLength={180} />
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field
            label="Slug"
            htmlFor="slug"
            hint={mode === "create" ? "Leave blank to generate from the title." : "Changing this changes the public URL."}
            error={fe?.slug}
          >
            <Input id="slug" name="slug" defaultValue={data.slug} placeholder="auto" />
          </Field>
          <Field label="Author name" htmlFor="authorName" error={fe?.authorName}>
            <Input id="authorName" name="authorName" defaultValue={data.authorName} />
          </Field>
        </div>
        <Field
          label="Short description"
          htmlFor="shortDescription"
          hint="One or two sentences shown on cards and in search results."
          error={fe?.shortDescription}
        >
          <Textarea
            id="shortDescription"
            name="shortDescription"
            defaultValue={data.shortDescription}
            rows={2}
            maxLength={200}
          />
        </Field>
      </Card>

      <Card className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold text-ink">Placement</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="Section" htmlFor="sectionId" required error={fe?.sectionId}>
            <Select
              id="sectionId"
              name="sectionId"
              value={sectionId}
              onChange={(e) => setSectionId(e.target.value)}
              required
            >
              {sections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Category" htmlFor="categoryId" error={fe?.categoryId}>
            <Select id="categoryId" name="categoryId" defaultValue={data.categoryId ?? ""}>
              <option value="">— None —</option>
              {visibleCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field
            label="Platform"
            htmlFor="platformId"
            hint="Link this guide to a specific platform."
            error={fe?.platformId}
          >
            <Select id="platformId" name="platformId" defaultValue={data.platformId ?? ""}>
              <option value="">— None —</option>
              {visiblePlatforms.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="Difficulty" htmlFor="difficulty">
            <Select id="difficulty" name="difficulty" defaultValue={data.difficulty}>
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>
                  {d[0] + d.slice(1).toLowerCase()}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Reading time (min)" htmlFor="readingMinutes" error={fe?.readingMinutes}>
            <Input
              id="readingMinutes"
              name="readingMinutes"
              inputMode="numeric"
              defaultValue={data.readingMinutes}
              placeholder="auto"
            />
          </Field>
          <div className="flex flex-col justify-center gap-2 pt-5">
            <label className="flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" name="featured" defaultChecked={data.featured} className="h-4 w-4 rounded border-border-strong" />
              Feature on landing pages
            </label>
            <label className="flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" name="isPaid" defaultChecked={data.isPaid} className="h-4 w-4 rounded border-border-strong" />
              Members-only (paid)
            </label>
          </div>
        </div>
      </Card>

      <Card className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold text-ink">Content</h2>
        <Field label="Display order" htmlFor="displayOrder" hint="Lower numbers appear first on attached platform pages. Shared guides use the same order across platforms." error={fe?.displayOrder}><Input id="displayOrder" name="displayOrder" type="number" min={0} max={100000} defaultValue={data.displayOrder} /></Field>
        <details className="rounded-md border border-border p-4">
          <summary className="cursor-pointer text-sm font-medium">Additional platforms & categories</summary>
          <p className="my-3 text-xs text-ink-subtle">Share this guide across multiple platforms and categories without duplicating it.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <fieldset><legend className="mb-2 text-sm">Platforms</legend><div className="max-h-60 space-y-2 overflow-auto">{additionalPlatforms.map((p) => <label key={p.id} className="flex items-start gap-2 text-sm"><input type="checkbox" name="platformIds" value={p.id} defaultChecked={data.platformIds?.includes(p.id)} className="mt-1" />{p.name}</label>)}</div></fieldset>
            <fieldset><legend className="mb-2 text-sm">Categories</legend><div className="max-h-60 space-y-2 overflow-auto">{visibleCategories.map((c) => <label key={c.id} className="flex items-start gap-2 text-sm"><input type="checkbox" name="categoryIds" value={c.id} defaultChecked={data.categoryIds?.includes(c.id)} className="mt-1" />{c.name}</label>)}</div></fieldset>
          </div>
        </details>
        <MarkdownField
          name="content"
          label="Body"
          defaultValue={data.content}
          required
          hint="The full guide. Keep guidance lawful — link to official processes and support channels."
        />
        <ImageField
          name="featuredImageUrl"
          label="Featured image"
          initialUrl={data.featuredImageUrl}
          hint="Shown at the top of the guide and on cards."
        />
      </Card>

      <GuideExtras types={guideTypes} initial={data} errors={fe} />

      <Card className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold text-ink">FAQ{mode === "edit" ? " & related" : ""}</h2>
        <FaqField defaultValue={data.faq} error={fe?.faq} />
        {mode === "edit" ? (
          <Field
            label="Related guides"
            htmlFor="relatedIds"
            hint="Hold Ctrl / ⌘ to select several. Shown at the end of the guide."
          >
            <select
              id="relatedIds"
              name="relatedIds"
              multiple
              size={8}
              defaultValue={data.related.map((r) => r.id)}
              className="w-full rounded-md border border-border-strong bg-background px-2 py-2 text-sm text-ink outline-none focus:border-primary"
            >
              {allGuides.map((g) => (
                <option key={g.id} value={g.id}>
                  {relatedIds.has(g.id) ? "★ " : ""}
                  {g.title}
                </option>
              ))}
            </select>
          </Field>
        ) : (
          <p className="text-xs text-ink-subtle">Link related guides after saving this draft.</p>
        )}
      </Card>

      <Card className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold text-ink">SEO</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Meta title" htmlFor="seoTitle" hint="Falls back to the guide title." error={fe?.seoTitle}>
            <Input id="seoTitle" name="seoTitle" defaultValue={data.seoTitle} maxLength={70} />
          </Field>
          <Field label="Canonical URL" htmlFor="canonicalUrl" error={fe?.canonicalUrl}>
            <Input id="canonicalUrl" name="canonicalUrl" defaultValue={data.canonicalUrl} placeholder="https://…" />
          </Field>
        </div>
        <Field label="Meta description" htmlFor="seoDescription" error={fe?.seoDescription}>
          <Textarea id="seoDescription" name="seoDescription" defaultValue={data.seoDescription} rows={2} maxLength={180} />
        </Field>
        <Field label="Keywords" htmlFor="keywords" hint="Comma-separated." error={fe?.keywords}>
          <Input id="keywords" name="keywords" defaultValue={data.keywords} />
        </Field>
        <Field label="Tags" htmlFor="tags" hint="Comma-separated. Created automatically if new." error={fe?.tags}>
          <Input id="tags" name="tags" defaultValue={data.tags} placeholder="fafsa, financial-aid" />
        </Field>
        <Field
          label="Schedule publish"
          htmlFor="scheduledFor"
          hint="Optional. Automations publish the guide at this time if it is in review or draft."
          error={fe?.scheduledFor}
        >
          <Input id="scheduledFor" name="scheduledFor" type="datetime-local" defaultValue={data.scheduledFor} />
        </Field>
      </Card>

      <div className="flex justify-end gap-2">
        <SubmitButton pendingText="Saving…">
          {mode === "create" ? "Create draft" : "Save changes"}
        </SubmitButton>
      </div>
    </form>
  );
}
