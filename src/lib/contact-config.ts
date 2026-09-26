import { z } from "zod";

export const CONTACT_DEFAULTS = {
  mainMessage: "Need Help? Talk to Us",
  shortDescription: "Have a question or need guidance? Reach out to us or join our channels for updates, opportunities and useful resources.",
  floatingText: "Need Help?",
  sectionTitle: "Need Help? Talk to Us",
  sectionDescription: "Have a question or need guidance? Reach out to us or join our channels for updates, opportunities and useful resources.",
  whatsappName: "WhatsApp", whatsappText: "Talk to us on WhatsApp", whatsappEnabled: false,
  telegramName: "Telegram", telegramText: "Join us on Telegram", telegramEnabled: false,
  floatingEnabled: true, showHeader: true, showFooter: true, showHome: true,
  showSections: false, showGuides: false,
};
export const CONTACT_SWITCHES = ["whatsappEnabled", "telegramEnabled", "floatingEnabled", "showHeader", "showFooter", "showHome", "showSections", "showGuides"] as const;
const copy = (max: number) => z.string().trim().min(1, "Enter the text to display.").max(max);
export const contactConfigSchema = z.object({
  mainMessage: copy(100), shortDescription: copy(500), floatingText: copy(35), sectionTitle: copy(100), sectionDescription: copy(500),
  whatsappName: copy(80), whatsappText: copy(80), whatsappEnabled: z.boolean(),
  telegramName: copy(80), telegramText: copy(80), telegramEnabled: z.boolean(),
  floatingEnabled: z.boolean(), showHeader: z.boolean(), showFooter: z.boolean(), showHome: z.boolean(), showSections: z.boolean(), showGuides: z.boolean(),
});
export type ContactConfig = z.infer<typeof contactConfigSchema>;
export type ContactSettings = ContactConfig & { whatsappUrl: string | null; telegramUrl: string | null };
export type Channel = "whatsapp" | "telegram";
const HOSTS = {
  whatsapp: new Set(["wa.me", "whatsapp.com", "www.whatsapp.com", "api.whatsapp.com", "web.whatsapp.com", "chat.whatsapp.com"]),
  telegram: new Set(["t.me", "telegram.me", "www.t.me", "www.telegram.me"]),
};
export function safeChannelUrl(value: unknown, channel: Channel): string | null {
  if (typeof value !== "string" || !value.trim() || value.length > 2000) return null;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" || url.username || url.password || url.port || !HOSTS[channel].has(url.hostname) || url.pathname === "/") return null;
    return url.href;
  } catch { return null; }
}
export const channelUrlSchema = (channel: Channel) => z.string().trim().max(2000).optional().refine(value => !value || !!safeChannelUrl(value, channel), `Enter a complete HTTPS ${channel === "whatsapp" ? "WhatsApp" : "Telegram"} chat or channel URL, or leave blank.`).transform(value => value ? safeChannelUrl(value, channel) : null);
export function readContactConfig(value: unknown): ContactConfig {
  const result = contactConfigSchema.safeParse({ ...CONTACT_DEFAULTS, ...(value && typeof value === "object" && !Array.isArray(value) ? value : {}) });
  return result.success ? result.data : { ...CONTACT_DEFAULTS };
}
export function contactChannels(settings: ContactSettings) {
  return (["whatsapp", "telegram"] as const).flatMap(channel => {
    const href = safeChannelUrl(settings[`${channel}Url`], channel);
    return settings[`${channel}Enabled`] && href ? [{ channel, href, name: settings[`${channel}Name`], text: settings[`${channel}Text`] }] : [];
  });
}
export function hasContactChannels(settings: ContactSettings) { return contactChannels(settings).length > 0; }
