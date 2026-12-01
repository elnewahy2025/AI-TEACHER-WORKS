import type { NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";
import { isAllowedEmail } from "./allowed-email";
import { logSignIn } from "./log-sign-in";
import { saveGoogleConnection } from "./save-google-connection";

export const authConfig: NextAuthConfig = {
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      authorization: {
        params: {
          scope: "openid email profile https://www.googleapis.com/auth/drive.file",
          access_type: "offline",
          prompt: "consent",
        },
      },
    }),
  ],
  callbacks: {
    async signIn({ profile }) {
      const email = profile?.email;
      if (!isAllowedEmail(email)) return false;
      await logSignIn(email as string).catch(() => undefined);
      return true;
    },
    async jwt({ token, account, profile }) {
      if (account?.refresh_token && profile?.email) {
        await saveGoogleConnection(profile.email, account.refresh_token);
        token.hasRefreshToken = true;
      }
      if (profile?.email) token.email = profile.email;
      return token;
    },
    async session({ session, token }) {
      if (session.user && typeof token.email === "string") {
        session.user.email = token.email;
      }
      return session;
    },
  },
};
