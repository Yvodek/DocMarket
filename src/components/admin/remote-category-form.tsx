"use client";
import { useActionState } from "react";
import { Banner, Card, Field, Input, Textarea, SubmitButton } from "@/components/admin/ui";
import { ImageField } from "@/components/admin/image-field";
import { MarkdownField } from "@/components/admin/markdown-field";
import type { ActionResult } from "@/lib/admin/form";
import type { ReactNode } from "react";

export function RemoteCategoryForm({ action, values = {}, children, visibilityNote }: { action: (prev: ActionResult | undefined, form: FormData) => Promise<ActionResult>; values?: Record<string, string | boolean>; children?: ReactNode; visibilityNote?: string }) {
  const [state, submit] = useActionState(action, undefined);
  const errors = state && !state.ok ? state.fieldErrors : {};
  const value = (key: string) => String(values[key] ?? "");
  return <form action={submit} className="flex flex-col gap-5"><Banner result={state} />
    {children}
    <Card className="flex flex-col gap-4"><h2 className="font-semibold">Category details</h2>
      <div className="grid gap-4 sm:grid-cols-2">{[["name", "Name"], ["slug", "URL name"], ["displayOrder", "Display order"], ["iconKey", "Icon (emoji or short text)"]].map(([key, label]) => <Field key={key} label={label} htmlFor={key} error={errors?.[key]}><Input id={key} name={key} defaultValue={value(key)} required={key === "name" || key === "slug"} type={key === "displayOrder" ? "number" : "text"} min={0} /></Field>)}</div>
      <Field label="Short description" htmlFor="shortDescription"><Textarea id="shortDescription" name="shortDescription" defaultValue={value("shortDescription")} maxLength={240} rows={2} /></Field>
      <MarkdownField name="description" label="Full description" defaultValue={value("description")} rows={6} />
      <div className="flex flex-wrap gap-5">{[["isActive", "Published"], ["featured", "Featured"]].map(([key, label]) => <label key={key} className="flex items-center gap-2 text-sm"><input name={key} type="checkbox" defaultChecked={values[key] === true} />{label}</label>)}</div>
      <p className="text-xs text-ink-subtle">{visibilityNote || "Unpublishing hides this category. Platforms assigned only to unpublished categories are hidden from Remote Work."}</p>
      <ImageField name="imageUrl" label="Category image" initialUrl={value("imageUrl")} /><ImageField name="bannerImageUrl" label="Category banner" initialUrl={value("bannerImageUrl")} />
    </Card>
    <Card className="flex flex-col gap-4"><h2 className="font-semibold">SEO & sharing</h2>{[["seoTitle", "SEO title"], ["seoDescription", "Meta description"], ["canonicalUrl", "Canonical URL"], ["ogTitle", "Open Graph title"], ["ogDescription", "Open Graph description"]].map(([key, label]) => <Field key={key} label={label} htmlFor={key} error={errors?.[key]}><Input id={key} name={key} defaultValue={value(key)} /></Field>)}<ImageField name="socialImageUrl" label="Social image" initialUrl={value("socialImageUrl")} /></Card>
    <SubmitButton>Save category</SubmitButton>
  </form>;
}
