"use client";
import { PROXY_FIELDS } from "@/lib/proxy-config";
import { Card, Field, Input, Select } from "@/components/admin/ui";
import { ImageField } from "@/components/admin/image-field";
import { MarkdownField } from "@/components/admin/markdown-field";
import { FaqField } from "@/components/admin/faq-field";
import { AVAILABILITY } from "@/lib/remote-work-config";
import { SELLER_FIELDS } from "@/lib/marketplace-config";

export type DirectoryInitial = Record<string, string> & { categoryIds?: never };
type Choice = { id: string; name: string; sectionId: string | null };

export function PlatformDirectoryFields({ values = {}, categoryIds = [], guideIds = [], categories, guides, errors, sectionId, marketplace = false, proxy = false }: {
  values?: Record<string, string>; categoryIds?: string[]; guideIds?: string[];
  categories: Choice[]; guides: Choice[]; errors?: Record<string, string>; sectionId: string; marketplace?: boolean; proxy?: boolean;
}) {
  const groups = [
    { title: "Application & assessments", fields: [["eligibility", "Eligibility"], ["applicationProcess", "How to apply / application steps"], ["assessmentInformation", "Assessment information and preparation"]] },
    { title: "Work & payments", fields: [["projectTypes", "Projects and typical tasks"], ["withdrawalInformation", "Withdrawal information"], ["verificationRequirements", "Verification requirements"]] },
    { title: "Help & preparation", fields: [["commonIssues", "Common issues"], ["tips", "Practical tips"]] },
  ];
  return <>
    <Card className="flex flex-col gap-4">
      <h2 className="font-semibold">Directory placement</h2>
      <fieldset><legend className="mb-2 text-sm">Categories (choose all that apply)</legend>
        <div className="grid gap-2 sm:grid-cols-2">{categories.filter(c => !proxy || c.sectionId === sectionId || categoryIds.includes(c.id)).map((c) => <label key={c.id} className="flex items-start gap-2 text-sm"><input type="checkbox" name="categoryIds" value={c.id} defaultChecked={categoryIds.includes(c.id)} className="mt-1" />{c.name}</label>)}</div>
      </fieldset>
      <Field label="Application URL" htmlFor="applicationUrl" error={errors?.applicationUrl}><Input id="applicationUrl" name="applicationUrl" defaultValue={values.applicationUrl} placeholder="https://…" /></Field>
      <ImageField name="coverImageUrl" label="Cover image" initialUrl={values.coverImageUrl} />
      <div className="grid gap-4 sm:grid-cols-2">
        {[["countries", "Countries / regions", "Comma-separated country names; leave blank if unverified."], ["equipment", "Equipment", ""], ["paymentMethods", "Payment methods", "Comma-separated, verified methods."], ["minimumPayout", "Minimum payout", "Include currency; leave blank if unverified."], ["paymentFrequency", "Payment frequency", ""], ["lastReviewedAt", "Last reviewed", ""]].map(([key, label, hint]) => <Field key={key} label={label} htmlFor={key} hint={hint} error={errors?.[key]}><Input id={key} name={key} type={key === "lastReviewedAt" ? "date" : "text"} defaultValue={values[key]} /></Field>)}
      </div>
      <Field label={proxy ? "Service availability" : "Application availability"} htmlFor="availabilityStatus"><Select id="availabilityStatus" name="availabilityStatus" defaultValue={values.availabilityStatus || "CHECK_OFFICIAL"}>{Object.entries(AVAILABILITY).map(([key, value]) => <option key={key} value={key}>{value}</option>)}</Select></Field>
      <p className="text-xs text-ink-subtle">Availability is separate from publishing. Only record verified requirements and terms; use official support for account problems.</p>
    </Card>
    {groups.map((group) => <Card key={group.title} className="flex flex-col gap-5"><h2 className="font-semibold">{group.title}</h2>{group.fields.map(([key, label]) => <div key={key}><MarkdownField name={key} label={label} defaultValue={values[key]} rows={6} />{errors?.[key] && <p className="text-danger text-sm">{errors[key]}</p>}</div>)}</Card>)}
    <Card className="flex flex-col gap-4"><h2 className="font-semibold">FAQs & linked guides</h2><FaqField defaultValue={values.faq || "[]"} error={errors?.faq} />
      <fieldset><legend className="mb-2 text-sm">Link existing guides</legend><div className="max-h-64 space-y-2 overflow-auto">{guides.map((g) => <label key={g.id} className="flex items-start gap-2 text-sm"><input type="checkbox" name="guideIds" value={g.id} defaultChecked={guideIds.includes(g.id)} className="mt-1" />{g.name}</label>)}</div></fieldset>
      <a href="/admin/guides/new" target="_blank" rel="noopener noreferrer" className="text-sm text-primary">Create a guide in a new tab</a>
    </Card>
    <Card className="flex flex-col gap-4"><h2 className="font-semibold">Social sharing & canonical URL</h2>
      {[["canonicalUrl", "Canonical URL"], ["ogTitle", "Open Graph title"], ["ogDescription", "Open Graph description"]].map(([key, label]) => <Field key={key} label={label} htmlFor={key} error={errors?.[key]}><Input id={key} name={key} defaultValue={values[key]} /></Field>)}
      <ImageField name="socialImageUrl" label="Social sharing image" initialUrl={values.socialImageUrl} />
    </Card>
    <Card><details open={marketplace} className="space-y-4"><summary className="cursor-pointer font-semibold">Marketplace seller information</summary>
      <p className="text-xs text-ink-subtle">For platforms listed in Marketplace. These fields are separate from Remote Work application information.</p>
      <Field label="Seller registration URL" htmlFor="sellerUrl"><Input id="sellerUrl" name="seller.sellerUrl" defaultValue={values["seller.sellerUrl"]} placeholder="https://…" /></Field>
      {Object.entries(SELLER_FIELDS).map(([key, label]) => <MarkdownField key={key} name={`seller.${key}`} label={label} defaultValue={values[`seller.${key}`]} rows={5} />)}
    </details></Card>
    <Card><details open={proxy} className="space-y-4"><summary className="cursor-pointer font-semibold">Proxy provider details & comparison</summary><p className="text-xs text-ink-subtle">Record current sources and test conditions. Leave unsupported pricing, location and performance claims blank.</p>{Object.entries(PROXY_FIELDS).map(([key, label]) => <MarkdownField key={key} name={`proxy.${key}`} label={label} defaultValue={values[`proxy.${key}`]} rows={4} />)}</details></Card>
  </>;
}
