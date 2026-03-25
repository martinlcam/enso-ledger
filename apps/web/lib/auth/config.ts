import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { db, users } from "@enso-ledger/db";
import NextAuth from "next-auth";
import { Resend } from "resend";
import type { EmailConfig } from "next-auth/providers/email";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

// Custom email provider using Resend (no nodemailer dependency)
const emailProvider: EmailConfig = {
  id: "email",
  type: "email",
  name: "Email",
  from: process.env.EMAIL_FROM || "onboarding@resend.dev",
  server: {
    host: "smtp.resend.com",
    port: 465,
    auth: {
      user: "resend",
      pass: process.env.RESEND_API_KEY || "",
    },
  },
  sendVerificationRequest: async ({ identifier, url, provider }) => {
    if (!resend) {
      throw new Error("RESEND_API_KEY is not configured");
    }

    const result = await resend.emails.send({
      from: provider.from as string,
      to: identifier,
      subject: "Sign in to Enso Ledger",
      html: `
        <html>
          <body>
            <h1>Sign in to Enso Ledger</h1>
            <p>Click the link below to sign in:</p>
            <a href="${url}">Sign in</a>
            <p>Or copy and paste this URL into your browser:</p>
            <p>${url}</p>
            <p>This link will expire in 24 hours.</p>
          </body>
        </html>
      `,
      text: `Sign in to Enso Ledger\n\nClick the link below to sign in:\n${url}\n\nThis link will expire in 24 hours.`,
    });

    if (result.error) {
      throw new Error(result.error.message);
    }
  },
};

const secret = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET;

if (!secret) {
  console.warn("⚠️  AUTH_SECRET or NEXTAUTH_SECRET is not set. Authentication may not work properly.");
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: process.env.DATABASE_URL ? DrizzleAdapter(db) : undefined,
  providers: [emailProvider],
  pages: {
    signIn: "/sign-in",
    verifyRequest: "/verify",
  },
  session: {
    strategy: "jwt",
  },
  secret: secret || "development-secret-change-in-production",
  callbacks: {
    async signIn({ user }) {
      if (!user?.id || !user?.email) return true;
      try {
        await db
          .insert(users)
          .values({
            id: user.id as string,
            email: user.email,
            name: user.name ?? null,
          })
          .onConflictDoUpdate({
            target: users.id,
            set: { email: user.email, name: user.name ?? null },
          });
      } catch {
        // ignore if users table not used or conflict
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
});
