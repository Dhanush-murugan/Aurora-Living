import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { forgotPasswordSchema } from "@/lib/validators";
import { sendPasswordResetEmail } from "@/lib/email";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });

    let demoResetUrl: string | undefined;
    if (user) {
      const token = crypto.randomBytes(24).toString("hex");
      const expiry = new Date(Date.now() + 60 * 60 * 1000);
      await prisma.user.update({
        where: { id: user.id },
        data: { resetToken: token, resetTokenExpiry: expiry },
      });
      const url = await sendPasswordResetEmail(email, token);
      // Returned strictly when running without live SMTP so client simulation can test reset end-to-end
      if (!process.env.RESEND_API_KEY) {
        demoResetUrl = url;
      }
    }

    return NextResponse.json({
      message: "If an account exists for that email, a reset link has been sent.",
      ...(demoResetUrl ? { demoResetUrl } : {}),
    });
  } catch (err) {
    console.error("Forgot password error:", err);
    return NextResponse.json({ error: "Could not process request." }, { status: 500 });
  }
}
