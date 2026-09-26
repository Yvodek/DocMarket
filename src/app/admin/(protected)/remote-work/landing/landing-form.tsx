"use client";
import { useActionState } from "react";
import { Banner, Card, Field, Input, Textarea, SubmitButton } from "@/components/admin/ui";
import { saveRemoteLanding } from "../actions";
import type { DEFAULT_LANDING } from "@/lib/remote-work-config";

export function LandingForm({ values, save = saveRemoteLanding }: { values: typeof DEFAULT_LANDING & Record<string, string>; save?: typeof saveRemoteLanding }) {
  const [state, action] = useActionState(save, undefined);
  return <form action={action} className="flex flex-col gap-4"><Banner result={state} /><Card className="flex flex-col gap-4">{Object.entries({ heroTitle: "Hero title", description: "Hero description", featuredTitle: "Featured heading", popularTitle: "Popular heading", guidesTitle: "Guides heading", ctaTitle: "Call-to-action title", ctaDescription: "Call-to-action description", ctaLabel: "Button label", ctaHref: "Button link", ...(values.typesTitle ? { typesTitle: "Types heading", useCasesTitle: "Use cases heading", topicsTitle: "Topics heading", freeWarning: "Free proxy warning" } : {}), ...(values.categoriesTitle ? { categoriesTitle: "Categories heading", nichesTitle: "Niches heading", adsTitle: "Advertising heading", researchTitle: "Research heading" } : {}) }).map(([key, label]) => <Field key={key} label={label} htmlFor={key} error={state && !state.ok ? state.fieldErrors?.[key] : undefined}>{(key.toLowerCase().includes("description") || key === "freeWarning") ? <Textarea id={key} name={key} defaultValue={values[key as keyof typeof values]} rows={3} /> : <Input id={key} name={key} defaultValue={values[key as keyof typeof values]} />}</Field>)}</Card><SubmitButton>Save landing page</SubmitButton></form>;
}
