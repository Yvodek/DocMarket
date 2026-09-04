"use client";

import { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Banner,
  Card,
  Field,
  Input,
  Textarea,
  SubmitButton,
} from "@/components/admin/ui";
import { useToast } from "@/components/admin/toast";
import { updateSettings } from "./actions";

type Settings = {
  siteName: string;
  tagline: string;
  contactEmail: string;
  contactPhone: string;
  telegramUrl: string;
  whatsappUrl: string;
  currency: string;
  senderName: string;
  senderEmail: string;
  seoTitle: string;
  seoDescription: string;
  analyticsId: string;
};

export function SettingsForm({ settings }: { settings: Settings }) {
  const router = useRouter();
  const toast = useToast();
  const [state, action] = useActionState(updateSettings, undefined);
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
    <form action={action} className="flex flex-col gap-5">
      <Banner result={state} />

      <Card className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold text-ink">Site details</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Site name" htmlFor="siteName" required error={fe?.siteName}>
            <Input id="siteName" name="siteName" defaultValue={settings.siteName} required />
          </Field>
          <Field label="Currency code" htmlFor="currency" hint="3 letters, e.g. USD">
            <Input id="currency" name="currency" defaultValue={settings.currency} maxLength={3} />
          </Field>
        </div>
        <Field label="Tagline" htmlFor="tagline">
          <Input id="tagline" name="tagline" defaultValue={settings.tagline} maxLength={200} />
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Contact email" htmlFor="contactEmail">
            <Input id="contactEmail" name="contactEmail" type="email" defaultValue={settings.contactEmail} />
          </Field>
          <Field label="Contact phone" htmlFor="contactPhone">
            <Input id="contactPhone" name="contactPhone" defaultValue={settings.contactPhone} />
          </Field>
          <Field
            label="Telegram"
            htmlFor="telegramUrl"
            hint="A t.me link or @handle. Shows a “Text us on Telegram” button on the site."
          >
            <Input id="telegramUrl" name="telegramUrl" defaultValue={settings.telegramUrl} placeholder="https://t.me/yourhandle" />
          </Field>
          <Field
            label="WhatsApp"
            htmlFor="whatsappUrl"
            hint="A wa.me link or a phone number with country code."
          >
            <Input id="whatsappUrl" name="whatsappUrl" defaultValue={settings.whatsappUrl} placeholder="https://wa.me/15551234567" />
          </Field>
        </div>
      </Card>

      <Card className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold text-ink">Email &amp; SEO</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Sender name" htmlFor="senderName">
            <Input id="senderName" name="senderName" defaultValue={settings.senderName} />
          </Field>
          <Field label="Sender email" htmlFor="senderEmail">
            <Input id="senderEmail" name="senderEmail" type="email" defaultValue={settings.senderEmail} />
          </Field>
        </div>
        <Field label="Default SEO title" htmlFor="seoTitle">
          <Input id="seoTitle" name="seoTitle" defaultValue={settings.seoTitle} maxLength={70} />
        </Field>
        <Field label="Default meta description" htmlFor="seoDescription">
          <Textarea id="seoDescription" name="seoDescription" defaultValue={settings.seoDescription} rows={2} maxLength={180} />
        </Field>
        <Field label="Analytics ID" htmlFor="analyticsId" hint="Optional — e.g. a Plausible/Umami site ID">
          <Input id="analyticsId" name="analyticsId" defaultValue={settings.analyticsId} />
        </Field>
      </Card>

      <div className="flex justify-end">
        <SubmitButton pendingText="Saving…">Save settings</SubmitButton>
      </div>
    </form>
  );
}
