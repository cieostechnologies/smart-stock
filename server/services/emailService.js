
import { BrevoClient } from "@getbrevo/brevo";

const brevo = new BrevoClient({
  apiKey: process.env.BREVO_API_KEY,
});

const sendEmail = async ({ to, subject, html }) => {
  if (!process.env.BREVO_API_KEY) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Brevo email service is not configured.");
    }

    console.warn("Brevo email service not configured.");
    console.log("Development email:", { to, subject, html });
    return;
  }

  if (!process.env.EMAIL_FROM) {
    throw new Error("EMAIL_FROM is not configured.");
  }

  await brevo.transactionalEmails.sendTransacEmail({
    sender: {
      name: process.env.EMAIL_FROM_NAME || "CIEOS Technologies",
      email: process.env.EMAIL_FROM,
    },
    to: [{ email: to }],
    subject,
    htmlContent: html,
  });
};

export const sendVerificationEmail = async (user, token) => {
  const verificationUrl =
    `${process.env.CLIENT_URL}/verify-email?token=${encodeURIComponent(token)}`;

  await sendEmail({
    to: user.email,
    subject: "Verify your Smart Stock account",
    html: `
      <h2>Welcome to Smart Stock</h2>
      <p>Hello ${user.firstName},</p>
      <p>Please verify your email address using the link below.</p>
      <p>
        <a href="${verificationUrl}">Verify my email</a>
      </p>
      <p>This link expires in 24 hours.</p>
      <p>If you did not create this account, please ignore this email.</p>
    `,
  });
};

export const sendPasswordResetEmail = async (user, token) => {
  const resetUrl =
    `${process.env.CLIENT_URL}/reset-password?token=${encodeURIComponent(token)}`;

  await sendEmail({
    to: user.email,
    subject: "Reset your Smart Stock password",
    html: `
      <h2>Password reset</h2>
      <p>Hello ${user.firstName},</p>
      <p>We received a request to reset your password.</p>
      <p>
        <a href="${resetUrl}">Reset my password</a>
      </p>
      <p>This link expires in 15 minutes.</p>
      <p>If you did not request this, ignore this email.</p>
    `,
  });
};
