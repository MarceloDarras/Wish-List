import nodemailer from "nodemailer";

export interface SendResetEmailInput {
  to: string;
  userName: string;
  resetUrl: string;
}

export type MailSendResult =
  | { sent: true; provider: "resend" | "smtp" }
  | { sent: false; reason: "not_configured" };

function buildResetEmailHtml({ userName, resetUrl }: Omit<SendResetEmailInput, "to">): string {
  const firstName = userName.split(" ")[0] || "Hola";
  return `
<!DOCTYPE html>
<html lang="es">
  <body style="margin:0;padding:24px;background:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#18181b;">
    <div style="max-width:520px;margin:0 auto;background:#ffffff;border:1px solid #d4d4d8;border-radius:16px;padding:32px;">
      <div style="font-size:20px;font-weight:700;color:#18181b;">Wishly</div>
      <h1 style="margin:20px 0 12px;font-size:22px;font-weight:700;color:#18181b;">
        Cambia tu contraseña
      </h1>
      <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#52525b;">
        Hola ${firstName}, recibimos una solicitud para cambiar la contraseña de tu cuenta en Wishly.
      </p>
      <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#52525b;">
        Haz clic en el siguiente botón para elegir una nueva contraseña. Este enlace vence en 30 minutos y solo puede usarse una vez.
      </p>
      <a href="${resetUrl}" style="display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;font-weight:600;font-size:15px;padding:12px 22px;border-radius:10px;">
        Cambiar contraseña
      </a>
      <p style="margin:24px 0 0;font-size:12px;line-height:1.5;color:#71717a;word-break:break-all;">
        Si el botón no funciona, copia y pega este enlace en tu navegador:<br/>
        <a href="${resetUrl}" style="color:#2563eb;">${resetUrl}</a>
      </p>
      <p style="margin:20px 0 0;font-size:12px;color:#71717a;">
        Si no solicitaste este cambio, puedes ignorar este correo.
      </p>
    </div>
  </body>
</html>`.trim();
}

function buildResetEmailText({ userName, resetUrl }: Omit<SendResetEmailInput, "to">): string {
  const firstName = userName.split(" ")[0] || "Hola";
  return [
    `Hola ${firstName},`,
    "",
    "Recibimos una solicitud para cambiar la contraseña de tu cuenta en Wishly.",
    "Abre el siguiente enlace (válido por 30 minutos, de un solo uso):",
    resetUrl,
    "",
    "Si no solicitaste este cambio, ignora este mensaje.",
  ].join("\n");
}

export async function sendPasswordResetEmail(
  input: SendResetEmailInput
): Promise<MailSendResult> {
  const subject = "Cambia tu contraseña en Wishly";
  const html = buildResetEmailHtml(input);
  const text = buildResetEmailText(input);

  const resendApiKey = process.env.RESEND_API_KEY;
  if (resendApiKey) {
    const from = process.env.EMAIL_FROM || "Wishly <onboarding@resend.dev>";
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [input.to],
        subject,
        html,
        text,
      }),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      throw new Error(`Error enviando correo con Resend (${res.status}): ${errBody}`);
    }

    return { sent: true, provider: "resend" };
  }

  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpUser = process.env.SMTP_USER?.trim();
  const rawSmtpPass = process.env.SMTP_PASS;

  if (smtpHost && smtpUser && rawSmtpPass) {
    const smtpPass = smtpHost.includes("gmail.com")
      ? rawSmtpPass.replace(/\s+/g, "")
      : rawSmtpPass.trim();
    const port = Number((process.env.SMTP_PORT || "587").trim());
    const secure = process.env.SMTP_SECURE === "true" || port === 465;
    const from = process.env.EMAIL_FROM?.trim() || `"Wishly" <${smtpUser}>`;

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port,
      secure,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    await transporter.sendMail({
      from,
      to: input.to,
      subject,
      text,
      html,
    });

    return { sent: true, provider: "smtp" };
  }

  return { sent: false, reason: "not_configured" };
}
