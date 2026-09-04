import { brand } from "@/lib/config/brand";
import type { EmailMessage } from "@/lib/email/send-email";

function money(cents: number, currency: string = brand.currency): string {
  return new Intl.NumberFormat(brand.locale, {
    style: "currency",
    currency,
  }).format(cents / 100);
}

export function bookingConfirmedEmail({
  to,
  name,
  bookingNumber,
  classTitle,
  startsAt,
  amountCents,
  currency,
  meetingUrl,
  manageUrl,
}: {
  to: string;
  name: string;
  bookingNumber: string;
  classTitle: string;
  startsAt: string;
  amountCents: number;
  currency: string;
  meetingUrl: string | null;
  manageUrl: string;
}): EmailMessage {
  const price = money(amountCents, currency);
  return {
    to,
    subject: `You're booked: ${classTitle}`,
    text: [
      `Hi ${name},`,
      ``,
      `Your class booking is confirmed.`,
      ``,
      `Class: ${classTitle}`,
      `When: ${startsAt}`,
      `Booking: ${bookingNumber}`,
      `Paid: ${price}`,
      meetingUrl ? `Join link: ${meetingUrl}` : "",
      ``,
      `Manage your booking: ${manageUrl}`,
      ``,
      `— ${brand.name}`,
    ]
      .filter(Boolean)
      .join("\n"),
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;">
        <h1 style="font-size:20px;">You're booked 🎉</h1>
        <p>Hi ${name}, your class booking is confirmed.</p>
        <table style="width:100%;font-size:14px;margin:16px 0;">
          <tr><td style="color:#888;">Class</td><td style="text-align:right;">${classTitle}</td></tr>
          <tr><td style="color:#888;">When</td><td style="text-align:right;">${startsAt}</td></tr>
          <tr><td style="color:#888;">Booking</td><td style="text-align:right;">${bookingNumber}</td></tr>
          <tr><td style="color:#888;">Paid</td><td style="text-align:right;">${price}</td></tr>
        </table>
        ${
          meetingUrl
            ? `<p><a href="${meetingUrl}" style="display:inline-block;background:#22c55e;color:#04140b;padding:10px 20px;border-radius:6px;text-decoration:none;font-weight:600;">Join the class</a></p>`
            : ""
        }
        <p><a href="${manageUrl}" style="color:#22c55e;">Manage your booking</a></p>
        <p style="color:#999;font-size:12px;">${brand.name}</p>
      </div>
    `,
  };
}

export function bookingPaymentFailedEmail({
  to,
  name,
  classTitle,
  retryUrl,
}: {
  to: string;
  name: string;
  classTitle: string;
  retryUrl: string;
}): EmailMessage {
  return {
    to,
    subject: `Payment didn't go through — ${classTitle}`,
    text: [
      `Hi ${name},`,
      ``,
      `We couldn't complete payment for "${classTitle}". No charge was made.`,
      `Try again: ${retryUrl}`,
      ``,
      `— ${brand.name}`,
    ].join("\n"),
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;">
        <h1 style="font-size:20px;">Payment didn't go through</h1>
        <p>Hi ${name}, we couldn't complete payment for "${classTitle}". No charge was made.</p>
        <p><a href="${retryUrl}" style="color:#22c55e;">Try again</a></p>
        <p style="color:#999;font-size:12px;">${brand.name}</p>
      </div>
    `,
  };
}

export function bookingReminderEmail({
  to,
  name,
  classTitle,
  startsAt,
  meetingUrl,
}: {
  to: string;
  name: string;
  classTitle: string;
  startsAt: string;
  meetingUrl: string | null;
}): EmailMessage {
  return {
    to,
    subject: `Reminder: ${classTitle} is coming up`,
    text: [
      `Hi ${name},`,
      ``,
      `"${classTitle}" starts ${startsAt}.`,
      meetingUrl ? `Join link: ${meetingUrl}` : "",
      ``,
      `— ${brand.name}`,
    ]
      .filter(Boolean)
      .join("\n"),
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;">
        <h1 style="font-size:20px;">Your class is coming up</h1>
        <p>Hi ${name}, "${classTitle}" starts <strong>${startsAt}</strong>.</p>
        ${
          meetingUrl
            ? `<p><a href="${meetingUrl}" style="display:inline-block;background:#22c55e;color:#04140b;padding:10px 20px;border-radius:6px;text-decoration:none;font-weight:600;">Join the class</a></p>`
            : ""
        }
        <p style="color:#999;font-size:12px;">${brand.name}</p>
      </div>
    `,
  };
}

export function bookingLookupEmail({
  to,
  lookupUrl,
}: {
  to: string;
  lookupUrl: string;
}): EmailMessage {
  return {
    to,
    subject: "Your bookings",
    text: [
      `Here's your link to view your class bookings with ${brand.name}:`,
      ``,
      lookupUrl,
      ``,
      `The link works for 24 hours.`,
      ``,
      `— ${brand.name}`,
    ].join("\n"),
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;">
        <h1 style="font-size:20px;">Your bookings</h1>
        <p>Here's your link to view your class bookings:</p>
        <p><a href="${lookupUrl}" style="display:inline-block;background:#22c55e;color:#04140b;padding:10px 20px;border-radius:6px;text-decoration:none;font-weight:600;">View my bookings</a></p>
        <p style="color:#666;font-size:13px;">The link works for 24 hours. If you didn't request it, ignore this email.</p>
        <p style="color:#999;font-size:12px;">${brand.name}</p>
      </div>
    `,
  };
}
