import { Card, Field, Input, Textarea } from "@/components/admin/ui";
import type { ContactConfig } from "@/lib/contact-config";

export function ContactEditor({config, urls, errors}: {config: ContactConfig; urls: {whatsappUrl: string; telegramUrl: string}; errors?: Record<string, string>}) {
  const fields = [["mainMessage", "Main message", 100], ["shortDescription", "Short description", 500], ["floatingText", "Floating button text", 35], ["sectionTitle", "Section title", 100], ["sectionDescription", "Section description", 500]] as const;
  const switches = [["floatingEnabled", "Enable floating widget"], ["showHeader", "Header help link"], ["showFooter", "Footer contact buttons"], ["showHome", "Homepage help section"], ["showSections", "Section-page help section"], ["showGuides", "Guide/resource help section"]] as const;
  return <Card className="flex flex-col gap-5">
    <h2 className="font-semibold text-ink">WhatsApp &amp; Telegram</h2>
    <p className="text-sm text-ink-muted">Save settings to publish changes immediately. Blank or disabled channels stay hidden. When both are unavailable, all contact controls disappear.</p>
    {(["whatsapp", "telegram"] as const).map(channel => {
      const label = channel === "whatsapp" ? "WhatsApp" : "Telegram";
      return <fieldset key={channel} className="space-y-4 rounded-xl border border-border p-4">
        <legend className="px-2 font-semibold">{label}</legend>
        <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" name={`contact.${channel}Enabled`} defaultChecked={config[`${channel}Enabled`]} />Enable {label}</label>
        <Field label={`${label} URL`} htmlFor={`${channel}Url`} error={errors?.[`${channel}Url`]} hint="Full HTTPS chat or channel link. Leave blank to hide."><Input id={`${channel}Url`} name={`${channel}Url`} defaultValue={urls[`${channel}Url`]} maxLength={2000} /></Field>
        {(["Name", "Text"] as const).map(suffix => <Field key={suffix} label={`${label} ${suffix === "Name" ? "channel/chat name" : "button text"}`} htmlFor={`contact.${channel}${suffix}`} error={errors?.[`${channel}${suffix}`]}><Input id={`contact.${channel}${suffix}`} name={`contact.${channel}${suffix}`} defaultValue={config[`${channel}${suffix}`]} required maxLength={80} /></Field>)}
      </fieldset>;
    })}
    {fields.map(([key,label,max]) => <Field key={key} label={label} htmlFor={`contact.${key}`} error={errors?.[key]}>{max === 500 ? <Textarea id={`contact.${key}`} name={`contact.${key}`} defaultValue={config[key]} rows={3} maxLength={max} required /> : <Input id={`contact.${key}`} name={`contact.${key}`} defaultValue={config[key]} maxLength={max} required />}</Field>)}
    <fieldset className="grid gap-2 sm:grid-cols-2"><legend className="mb-2 text-sm font-semibold">Placement</legend>{switches.map(([key,label]) => <label key={key} className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" name={`contact.${key}`} defaultChecked={config[key]} />{label}</label>)}</fieldset>
  </Card>;
}
