import { prisma } from "./prisma";
import { formatINR } from "./pricing";

export async function sendOrderConfirmationEmail(params: {
  toEmail: string;
  customerName: string;
  orderNumber: string;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
}) {
  const subject = `Aurora Living — Order Confirmation ${params.orderNumber}`;
  const bodyPreview = `Dear ${params.customerName}, thank you for choosing Aurora Living. Your order ${params.orderNumber} (${formatINR(params.totalAmount)}) via ${params.paymentMethod} is currently ${params.paymentStatus}. Track your delivery anytime at /track-order.`;

  let status = "SIMULATED";

  // Live Resend integration when API key is provided
  if (process.env.RESEND_API_KEY) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM || "orders@auroraliving.in",
          to: [params.toEmail],
          subject,
          html: `
            <div style="font-family: Georgia, serif; background:#F5F1E8; padding:32px; color:#242424;">
              <h1 style="letter-spacing:0.12em; font-weight:400;">AURORA LIVING</h1>
              <p>Dear ${params.customerName},</p>
              <p>Thank you for your order <strong>${params.orderNumber}</strong>.</p>
              <p><strong>Total:</strong> ${formatINR(params.totalAmount)}<br/>
                 <strong>Payment:</strong> ${params.paymentMethod} (${params.paymentStatus})</p>
              <p style="font-size:13px; color:#555;">We will notify you again when your order leaves our studio.</p>
            </div>
          `,
        }),
      });
      status = res.ok ? "SENT" : "FAILED";
    } catch {
      status = "FAILED";
    }
  } else {
    console.info(`[Email Simulated] To: ${params.toEmail} | Subject: ${subject}`);
  }

  await prisma.emailLog.create({
    data: {
      toEmail: params.toEmail,
      subject,
      bodyPreview,
      orderNumber: params.orderNumber,
      status,
    },
  });
}

export async function sendPasswordResetEmail(toEmail: string, token: string) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const resetUrl = `${siteUrl}/forgot-password?token=${token}`;
  const subject = "Aurora Living — Reset Your Password";
  const bodyPreview = `Use this link to reset your password (valid for 1 hour): ${resetUrl}`;

  console.info(`[Password Reset Simulated] To: ${toEmail} | Link: ${resetUrl}`);

  await prisma.emailLog.create({
    data: {
      toEmail,
      subject,
      bodyPreview,
      status: "SIMULATED",
    },
  });

  return resetUrl;
}
