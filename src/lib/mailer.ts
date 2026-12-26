import nodemailer from "nodemailer";

export interface SendResetEmailInput {
  to: string;
  userName: string;
  resetUrl: string;
}

export type MailSendResult =
  | { sent: true; provider: "resend" | "smtp" }
  | { sent: false; reason: "not_configured" };

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildResetEmailHtml({ userName, resetUrl }: Omit<SendResetEmailInput, "to">): string {
  const firstName = escapeHtml(userName.trim().split(/\s+/)[0] || "Hola");
  const safeResetUrl = escapeHtml(resetUrl);

  return `<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="color-scheme" content="light dark" />
    <meta name="supported-color-schemes" content="light dark" />
    <title>Cambia tu contraseña en PickWish</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
    <style>
      @media (prefers-color-scheme: dark) {
        .email-bg { background-color: #0b1324 !important; }
        .email-card { background-color: #15233d !important; border-color: #263959 !important; }
        .email-badge { background-color: #1e3a5f !important; color: #93c5fd !important; }
        .email-title { color: #ffffff !important; }
        .email-text { color: #cbd5e1 !important; }
        .email-strong { color: #ffffff !important; }
        .email-divider { border-top-color: #263959 !important; }
        .email-link-box { background-color: #101b30 !important; border-color: #263959 !important; }
        .email-link { color: #60a5fa !important; }
        .email-muted { color: #94a3b8 !important; }
        .email-footer { background-color: #101b30 !important; border-top-color: #263959 !important; }
      }
      @media only screen and (max-width: 560px) {
        .email-shell { padding: 16px 12px !important; }
        .email-body { padding: 24px 20px !important; }
        .email-header { padding: 24px 20px !important; }
        .email-footer { padding: 16px 20px !important; }
      }
    </style>
  </head>
  <body class="email-bg" style="margin:0;padding:0;background-color:#f4f4f5;font-family:'Plus Jakarta Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#18181b;-webkit-font-smoothing:antialiased;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">
      Recibimos una solicitud para cambiar tu contraseña en PickWish. Este enlace vence en 30 minutos.
    </div>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="email-bg" style="background-color:#f4f4f5;">
      <tr>
        <td align="center" class="email-shell" style="padding:36px 16px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="email-card" style="max-width:520px;width:100%;background-color:#ffffff;border:1px solid #d4d4d8;border-radius:16px;overflow:hidden;box-shadow:0 2px 6px rgba(24,24,27,0.06);">
            <!-- Header azul centrado -->
            <tr>
              <td align="center" class="email-header" style="background-color:#2563eb;background-image:linear-gradient(135deg,#2563eb 0%,#1d4ed8 100%);border-radius:15px 15px 0 0;padding:28px 32px;text-align:center;">
                <div style="font-size:26px;font-weight:700;line-height:1.2;letter-spacing:-0.025em;color:#ffffff;text-align:center;">
                  PickWish
                </div>
                <div style="margin-top:6px;font-size:13px;font-weight:500;line-height:1.4;color:#dbeafe;text-align:center;">
                  Tu lista de deseos compartible
                </div>
              </td>
            </tr>

            <!-- Contenido principal -->
            <tr>
              <td class="email-body" style="padding:32px 32px 28px;">
                <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td class="email-badge" style="background-color:#dbeafe;color:#1d4ed8;font-size:12px;font-weight:600;line-height:1;padding:6px 12px;border-radius:999px;">
                      Seguridad de tu cuenta
                    </td>
                  </tr>
                </table>

                <h1 class="email-title" style="margin:16px 0 12px;font-size:22px;font-weight:700;line-height:1.3;letter-spacing:-0.015em;color:#18181b;">
                  Cambia tu contraseña
                </h1>

                <p class="email-text" style="margin:0 0 12px;font-size:15px;line-height:1.6;color:#52525b;">
                  Hola <strong class="email-strong" style="color:#18181b;font-weight:600;">${firstName}</strong>, recibimos una solicitud para cambiar la contraseña de tu cuenta en PickWish.
                </p>

                <p class="email-text" style="margin:0 0 26px;font-size:15px;line-height:1.6;color:#52525b;">
                  Haz clic en el siguiente botón para elegir una nueva contraseña. Este enlace vence en <strong class="email-strong" style="color:#18181b;font-weight:600;">30 minutos</strong> y solo puede usarse una vez.
                </p>

                <!-- Botón principal -->
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td align="center" style="padding:0 0 28px;">
                      <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                        <tr>
                          <td align="center" bgcolor="#2563eb" style="background-color:#2563eb;border-radius:12px;">
                            <a href="${safeResetUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:13px 28px;font-size:15px;font-weight:600;line-height:1.2;color:#ffffff;text-decoration:none;border-radius:12px;">
                              Cambiar contraseña
                            </a>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>

                <!-- División entre botón y enlace manual -->
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td class="email-divider" style="border-top:1px solid #d4d4d8;font-size:1px;line-height:1px;height:1px;">&nbsp;</td>
                  </tr>
                  <tr>
                    <td style="font-size:1px;line-height:24px;height:24px;">&nbsp;</td>
                  </tr>
                </table>

                <!-- Opción alternativa de copiar y pegar -->
                <p class="email-text" style="margin:0 0 10px;font-size:13px;font-weight:600;line-height:1.5;color:#52525b;">
                  Si el botón no funciona, copia y pega este enlace en tu navegador:
                </p>

                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td class="email-link-box" style="background-color:#f4f4f5;border:1px solid #d4d4d8;border-radius:10px;padding:12px 14px;">
                      <a href="${safeResetUrl}" target="_blank" rel="noopener noreferrer" class="email-link" style="color:#2563eb;font-size:12px;line-height:1.5;text-decoration:underline;word-break:break-all;overflow-wrap:anywhere;">
                        ${safeResetUrl}
                      </a>
                    </td>
                  </tr>
                </table>

                <p class="email-muted" style="margin:20px 0 0;font-size:12px;line-height:1.5;color:#71717a;">
                  Si no solicitaste este cambio, puedes ignorar este correo con tranquilidad. Tu contraseña actual seguirá igual.
                </p>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td align="center" class="email-footer" style="background-color:#f4f4f5;border-top:1px solid #d4d4d8;border-radius:0 0 15px 15px;padding:18px 32px;text-align:center;">
                <p class="email-muted" style="margin:0;font-size:12px;line-height:1.5;color:#71717a;">
                  <strong class="email-strong" style="color:#18181b;font-weight:700;">PickWish</strong> · Tu lista de deseos compartible
                </p>
                <p class="email-muted" style="margin:4px 0 0;font-size:11px;line-height:1.4;color:#71717a;">
                  Este es un correo automático, por favor no respondas a este mensaje.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`.trim();
}

function buildResetEmailText({ userName, resetUrl }: Omit<SendResetEmailInput, "to">): string {
  const firstName = userName.split(" ")[0] || "Hola";
  return [
    `Hola ${firstName},`,
    "",
    "Recibimos una solicitud para cambiar la contraseña de tu cuenta en PickWish.",
    "Abre el siguiente enlace (válido por 30 minutos, de un solo uso):",
    resetUrl,
    "",
    "Si no solicitaste este cambio, ignora este mensaje.",
  ].join("\n");
}

export async function sendPasswordResetEmail(
  input: SendResetEmailInput
): Promise<MailSendResult> {
  const subject = "Cambia tu contraseña en PickWish";
  const html = buildResetEmailHtml(input);
  const text = buildResetEmailText(input);

  const resendApiKey = process.env.RESEND_API_KEY;
  if (resendApiKey) {
    const from = process.env.EMAIL_FROM || "PickWish <onboarding@resend.dev>";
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
    const from = process.env.EMAIL_FROM?.trim() || `"PickWish" <${smtpUser}>`;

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
