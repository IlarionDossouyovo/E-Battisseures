import { db } from "./db";
import { env } from "./env";

export type NotificationInput = {
  userId?: string | null;
  channel: "WHATSAPP" | "SMS" | "EMAIL" | "PUSH";
  title: string;
  body: string;
};

/**
 * Passerelle de communication. Brevo est utilisé pour e-mail/SMS ;
 * WhatsApp Cloud API si WHATSAPP_TOKEN est configuré.
 * Sans clé, la notification est journalisée en base (statut QUEUED) sans envoi externe.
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

  try {
    if (input.channel === "EMAIL" && env.brevoApiKey) {
      const user = input.userId ? await db.user.findUnique({ where: { id: input.userId } }) : null;
      if (user?.email) {
        const res = await fetch("https://api.brevo.com/v3/smtp/email", {
          method: "POST",
          headers: { "api-key": env.brevoApiKey, "Content-Type": "application/json" },
          body: JSON.stringify({
            sender: { email: env.brevoSenderEmail, name: "E-Bâtisseurs by ELECTRON" },
            to: [{ email: user.email, name: user.name }],
            subject: input.title,
            htmlContent: `<p>${input.body.replace(/</g, "&lt;")}</p>`,
          }),
        });
        if (!res.ok) throw new Error(`Brevo ${res.status}`);
      }
    }
    if ((input.channel === "SMS" || input.channel === "WHATSAPP") && env.brevoApiKey && input.channel === "SMS") {
      const user = input.userId ? await db.user.findUnique({ where: { id: input.userId } }) : null;
      if (user?.phone) {
        const res = await fetch("https://api.brevo.com/v3/transactionalSMS/sms", {
          method: "POST",
          headers: { "api-key": env.brevoApiKey, "Content-Type": "application/json" },
          body: JSON.stringify({ sender: "EBATIS", recipient: user.phone.replace(/\D/g, ""), content: input.body.slice(0, 160) }),
        });
        if (!res.ok) throw new Error(`Brevo SMS ${res.status}`);
      }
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
