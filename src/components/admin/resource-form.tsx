"use client";

import { useActionState, useEffect, useRef } from "react";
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
import { MarkdownField } from "@/components/admin/markdown-field";
import { useToast } from "@/components/admin/toast";
import { RESOURCE_CATEGORIES } from "@/lib/admin/content-schema";
import type { ActionResult } from "@/lib/admin/form";

export type ResourceInitial = {
  name: string;
  slug: string;
  category: string;
  description: string;
  websiteUrl: string;
  officialUrl: string;
  country: string;
  region: string;
  availability: string;
  requirements: string;
  verificationRequirements: string;
  fees: string;
  processingTime: string;
  currencies: string;
  rating: string;
  featured: boolean;
  displayOrder: string;
  seoTitle: string;
  seoDescription: string;
};

const EMPTY: ResourceInitial = {
  name: "",
  slug: "",
  category: "BANK",
  description: "",
  websiteUrl: "",
  officialUrl: "",
  country: "",
  region: "",
  availability: "",
  requirements: "",
  verificationRequirements: "",
  fees: "",
  processingTime: "",
  currencies: "",
  rating: "",
  featured: false,
  displayOrder: "0",
  seoTitle: "",
  seoDescription: "",
};

const LABELS: Record<string, string> = {
  BANK: "Bank",
  PAYMENT_PROCESSOR: "Payment processor",
  ESCROW: "Escrow service",
  PROXY: "Proxy / privacy",
  REMOTE_WORK: "Remote work",
  MARKETPLACE: "Marketplace",
  EDUCATION: "Education",
};

export function ResourceForm({
  mode,
  action,
  initial,
}: {
  mode: "create" | "edit";
  action: (
    prev: ActionResult | undefined,
    formData: FormData
  ) => Promise<ActionResult>;
  initial?: ResourceInitial;
}) {
  const router = useRouter();
  const toast = useToast();
  const data = initial ?? EMPTY;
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
            <Input id="name" name="name" defaultValue={data.name} required maxLength={160} />
          </Field>
          <Field
            label="Slug"
            htmlFor="slug"
            hint={mode === "create" ? "Leave blank to auto-generate." : "Changes the /r/… link."}
            error={fe?.slug}
          >
            <Input id="slug" name="slug" defaultValue={data.slug} placeholder="auto" />
          </Field>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="Category" htmlFor="category" required error={fe?.category}>
            <Select id="category" name="category" defaultValue={data.category} required>
              {RESOURCE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {LABELS[c] ?? c}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Rating (0–5)" htmlFor="rating" error={fe?.rating}>
            <Input id="rating" name="rating" inputMode="decimal" defaultValue={data.rating} placeholder="e.g. 4.5" />
          </Field>
          <Field label="Display order" htmlFor="displayOrder" error={fe?.displayOrder}>
            <Input id="displayOrder" name="displayOrder" inputMode="numeric" defaultValue={data.displayOrder} />
          </Field>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Website URL" htmlFor="websiteUrl" hint="Where the outbound /r/ link points." error={fe?.websiteUrl}>
            <Input id="websiteUrl" name="websiteUrl" defaultValue={data.websiteUrl} placeholder="https://…" />
          </Field>
          <Field label="Official URL" htmlFor="officialUrl" hint="Canonical/official page, if different." error={fe?.officialUrl}>
            <Input id="officialUrl" name="officialUrl" defaultValue={data.officialUrl} placeholder="https://…" />
          </Field>
        </div>
        <label className="flex items-center gap-2 text-sm text-ink">
          <input type="checkbox" name="featured" defaultChecked={data.featured} className="h-4 w-4 rounded border-border-strong" />
          Feature in the directory
        </label>
      </Card>

      <Card className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold text-ink">Details</h2>
        <MarkdownField
          name="description"
          label="Description"
          defaultValue={data.description}
          hint="Neutral, factual summary. Explain the legitimate verification process — never how to bypass it."
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Country" htmlFor="country" error={fe?.country}>
            <Input id="country" name="country" defaultValue={data.country} />
          </Field>
          <Field label="Region" htmlFor="region" error={fe?.region}>
            <Input id="region" name="region" defaultValue={data.region} />
          </Field>
          <Field label="Availability" htmlFor="availability" error={fe?.availability}>
            <Input id="availability" name="availability" defaultValue={data.availability} placeholder="e.g. 150+ countries" />
          </Field>
          <Field label="Currencies" htmlFor="currencies" error={fe?.currencies}>
            <Input id="currencies" name="currencies" defaultValue={data.currencies} placeholder="USD, EUR, GBP" />
          </Field>
          <Field label="Fees" htmlFor="fees" error={fe?.fees}>
            <Input id="fees" name="fees" defaultValue={data.fees} placeholder="e.g. 1% conversion" />
          </Field>
          <Field label="Processing time" htmlFor="processingTime" error={fe?.processingTime}>
            <Input id="processingTime" name="processingTime" defaultValue={data.processingTime} placeholder="e.g. 1–2 business days" />
          </Field>
        </div>
        <Field label="Account requirements" htmlFor="requirements" error={fe?.requirements}>
          <Textarea id="requirements" name="requirements" defaultValue={data.requirements} rows={3} />
        </Field>
        <Field
          label="Verification requirements"
          htmlFor="verificationRequirements"
          hint="What legitimate documents are accepted and how to complete identity verification."
          error={fe?.verificationRequirements}
        >
          <Textarea id="verificationRequirements" name="verificationRequirements" defaultValue={data.verificationRequirements} rows={3} />
        </Field>
      </Card>

      <Card className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold text-ink">SEO</h2>
        <Field label="Meta title" htmlFor="seoTitle" hint="Falls back to the resource name." error={fe?.seoTitle}>
          <Input id="seoTitle" name="seoTitle" defaultValue={data.seoTitle} maxLength={70} />
        </Field>
        <Field label="Meta description" htmlFor="seoDescription" error={fe?.seoDescription}>
          <Textarea id="seoDescription" name="seoDescription" defaultValue={data.seoDescription} rows={2} maxLength={180} />
        </Field>
      </Card>

      <div className="flex justify-end">
        <SubmitButton pendingText="Saving…">
          {mode === "create" ? "Create draft" : "Save changes"}
        </SubmitButton>
      </div>
    </form>
  );
}
