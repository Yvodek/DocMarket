"use client";

import { useActionState, useEffect, useRef, useState } from "react";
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
import { useToast } from "@/components/admin/toast";
import type { ActionResult } from "@/lib/admin/form";
import { PlatformDirectoryFields } from "@/components/admin/platform-directory-fields";

type Ref = { id: string; name: string; slug?: string };

export type PlatformInitial = {
  name: string;
  slug: string;
  sectionId: string;
  kind: string;
  tagline: string;
  overview: string;
  logoUrl: string;
  officialUrl: string;
  workType: string;
  requirements: string;
  geoAvailability: string;
  skillsNeeded: string;
  earningInfo: string;
  featured: boolean;
  displayOrder: string;
  seoTitle: string;
  seoDescription: string;
};

const EMPTY: PlatformInitial = {
  name: "",
  slug: "",
  sectionId: "",
  kind: "REMOTE_WORK",
  tagline: "",
  overview: "",
  logoUrl: "",
  officialUrl: "",
  workType: "",
  requirements: "",
  geoAvailability: "",
  skillsNeeded: "",
  earningInfo: "",
  featured: false,
  displayOrder: "0",
  seoTitle: "",
  seoDescription: "",
};

export function PlatformForm({
  mode,
  action,
  initial,
  sections,
  categories = [], guides = [], directoryValues, categoryIds, guideIds, defaultSectionId,
}: {
  mode: "create" | "edit";
  action: (
    prev: ActionResult | undefined,
    formData: FormData
  ) => Promise<ActionResult>;
  initial?: PlatformInitial;
  sections: Ref[];
  categories?: { id: string; name: string; sectionId: string | null }[];
  guides?: { id: string; name: string; sectionId: string | null }[];
  directoryValues?: Record<string, string>;
  categoryIds?: string[]; guideIds?: string[]; defaultSectionId?: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const data = initial ?? EMPTY;
  const [sectionId, setSectionId] = useState(data.sectionId || defaultSectionId || sections[0]?.id || "");
  const [kind, setKind] = useState(initial?.kind || (sections.find((s) => s.id === sectionId)?.slug === "proxies" ? "PROXY" : sections.find((s) => s.id === sectionId)?.slug === "marketplace" ? "MARKETPLACE" : "REMOTE_WORK"));
  const [state, formAction] = useActionState(action, undefined);
  const handled = useRef<unknown>(null);

  useEffect(() => {
    if (state && state !== handled.current) {
      handled.current = state;
      toast.fromResult(state);
      if (state.ok) router.refresh();
    }
  }, [state, toast, router]);

  const fe = state && !state.ok ? state.fieldErrors : undefined;

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <Banner result={state} />

      <Card className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold text-ink">Basics</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Name" htmlFor="name" required error={fe?.name}>
            <Input id="name" name="name" defaultValue={data.name} required maxLength={120} />
          </Field>
          <Field
            label="Slug"
            htmlFor="slug"
            hint={mode === "create" ? "Leave blank to auto-generate." : "Changes the public URL."}
            error={fe?.slug}
          >
            <Input id="slug" name="slug" defaultValue={data.slug} placeholder="auto" />
          </Field>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Section" htmlFor="sectionId" required error={fe?.sectionId}>
            <Select id="sectionId" name="sectionId" value={sectionId} onChange={(event) => { setSectionId(event.target.value); const slug = sections.find((s) => s.id === event.target.value)?.slug; if (slug === "proxies" || slug === "marketplace" || slug === "remote-work") setKind(slug === "proxies" ? "PROXY" : slug === "marketplace" ? "MARKETPLACE" : "REMOTE_WORK"); }} required>
              {sections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Kind" htmlFor="kind">
            <Select id="kind" name="kind" value={kind} onChange={(event) => setKind(event.target.value)}>
              <option value="REMOTE_WORK">Remote work</option>
              <option value="MARKETPLACE">Marketplace</option>
              <option value="PROXY">Proxy provider</option>
            </Select>
          </Field>
        </div>
        <Field label="Tagline" htmlFor="tagline" error={fe?.tagline}>
          <Input id="tagline" name="tagline" defaultValue={data.tagline} maxLength={200} />
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Official URL" htmlFor="officialUrl" hint="The provider's real website." error={fe?.officialUrl}>
            <Input id="officialUrl" name="officialUrl" defaultValue={data.officialUrl} placeholder="https://…" />
          </Field>
          <Field label="Display order" htmlFor="displayOrder" error={fe?.displayOrder}>
            <Input id="displayOrder" name="displayOrder" inputMode="numeric" defaultValue={data.displayOrder} />
          </Field>
        </div>
        <ImageField name="logoUrl" label="Logo" initialUrl={data.logoUrl} hint="Small square image works best." />
        <label className="flex items-center gap-2 text-sm text-ink">
          <input type="checkbox" name="featured" defaultChecked={data.featured} className="h-4 w-4 rounded border-border-strong" />
          Feature on the section landing page
        </label>
      </Card>

      <Card className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold text-ink">About the platform</h2>
        <MarkdownField
          name="overview"
          label="Overview"
          defaultValue={data.overview}
          hint="What it is and how it works. Describe the legitimate signup and verification process — never how to fake it."
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Work type" htmlFor="workType" error={fe?.workType}>
            <Input id="workType" name="workType" defaultValue={data.workType} placeholder="e.g. AI training tasks" />
          </Field>
          <Field label="Geographic availability" htmlFor="geoAvailability" error={fe?.geoAvailability}>
            <Input id="geoAvailability" name="geoAvailability" defaultValue={data.geoAvailability} placeholder="e.g. US, UK, Canada" />
          </Field>
        </div>
        <Field label="Skills needed" htmlFor="skillsNeeded" hint="Comma-separated." error={fe?.skillsNeeded}>
          <Input id="skillsNeeded" name="skillsNeeded" defaultValue={data.skillsNeeded} />
        </Field>
        <Field label="Requirements" htmlFor="requirements" error={fe?.requirements}>
          <Textarea id="requirements" name="requirements" defaultValue={data.requirements} rows={4} />
        </Field>
        <Field label="Earning info" htmlFor="earningInfo" error={fe?.earningInfo}>
          <Textarea id="earningInfo" name="earningInfo" defaultValue={data.earningInfo} rows={4} />
        </Field>
      </Card>

      <Card className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold text-ink">SEO</h2>
        <Field label="Meta title" htmlFor="seoTitle" hint="Falls back to the platform name." error={fe?.seoTitle}>
          <Input id="seoTitle" name="seoTitle" defaultValue={data.seoTitle} maxLength={70} />
        </Field>
        <Field label="Meta description" htmlFor="seoDescription" error={fe?.seoDescription}>
          <Textarea id="seoDescription" name="seoDescription" defaultValue={data.seoDescription} rows={2} maxLength={180} />
        </Field>
      </Card>

      <PlatformDirectoryFields values={directoryValues} categories={categories} guides={guides} categoryIds={categoryIds} guideIds={guideIds} errors={fe} sectionId={sectionId} marketplace={sections.find((s) => s.id === sectionId)?.slug === "marketplace"} proxy={sections.find((s) => s.id === sectionId)?.slug === "proxies"} />
      <div className="flex justify-end">
        <SubmitButton pendingText="Saving…">
          {mode === "create" ? "Create draft" : "Save changes"}
        </SubmitButton>
      </div>
    </form>
  );
}
