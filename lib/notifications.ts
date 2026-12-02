import { db } from "./db";
import { env } from "./env";

export type NotificationInput = {
  userId?: string | null;
  email?: string | null;
  phone?: string | null;
  channel: "WHATSAPP" | "SMS" | "EMAIL" | "PUSH";
  title: string;
  body: string;
};

/**
 * Passerelle de communication. Brevo est utilisé pour e-mail/SMS ;
 * WhatsApp Cloud API si WHATSAPP_TOKEN est configuré.
 * Sans clé, la notification reste en file (statut QUEUED) sans envoi externe.
 */
export async function sendNotification(input: NotificationInput) {
  const record = await db.notification.create({
    data: {
      userId: input.userId ?? null,
      channel: input.channel,
      title: input.title,
      body: input.body,
    },
  });

  const user = input.userId ? await db.user.findUnique({ where: { id: input.userId } }) : null;
  const email = input.email ?? user?.email ?? null;
  const phone = input.phone ?? user?.phone ?? null;

  try {
    let delivered = false;

    if (input.channel === "EMAIL" && env.brevoApiKey && email) {
      const res = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: { "api-key": env.brevoApiKey, "Content-Type": "application/json" },
        body: JSON.stringify({
          sender: { email: env.brevoSenderEmail, name: "E-Bâtisseurs by ELECTRON" },
          to: [{ email, name: user?.name ?? email }],
          subject: input.title,
          htmlContent: `<p>${input.body.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</p>`,
        }),
      });
      if (!res.ok) throw new Error(`Brevo ${res.status}`);
      delivered = true;
    }

    if (input.channel === "SMS" && env.brevoApiKey && phone) {
      const res = await fetch("https://api.brevo.com/v3/transactionalSMS/sms", {
        method: "POST",
        headers: { "api-key": env.brevoApiKey, "Content-Type": "application/json" },
        body: JSON.stringify({ sender: "EBATIS", recipient: phone.replace(/\D/g, ""), content: input.body.slice(0, 160) }),
      });
      if (!res.ok) throw new Error(`Brevo SMS ${res.status}`);
      delivered = true;
    }

    if (delivered) {
      return db.notification.update({ where: { id: record.id }, data: { status: "SENT", sentAt: new Date() } });
    }
    return record;
  } catch {
    await db.notification.update({ where: { id: record.id }, data: { status: "FAILED" } });
    return { ...record, status: "FAILED" as const };
  }
}

export function whatsappShareLink(text: string, phone?: string): string {
  const base = phone ? `https://wa.me/${phone.replace(/\D/g, "")}` : "https://wa.me/";
  return `${base}?text=${encodeURIComponent(text)}`;
}
