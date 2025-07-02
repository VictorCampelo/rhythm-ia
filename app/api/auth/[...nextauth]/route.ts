import NextAuth, { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import GitHubProvider from "next-auth/providers/github";
import { AuthService } from "@/app/lib/services/auth-service";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async signIn({ user, account }: any) {
      if (!user.email) {
        return false;
      }

      try {
        const existingUser = await AuthService.getUserByEmail(user.email);
        if (!existingUser) {
          await AuthService.createUser({
            email: user.email,
            name: user.name || "Unknown User",
            image: user.image || undefined,
            provider: account?.provider || "unknown",
          });
        }
      } catch (error) {
        return false;
      }

      return true;
    },
    async jwt({ token, user, account }: any) {
      if (account && user?.email) {
        const dbUser = await AuthService.getUserByEmail(user.email);
        if (dbUser) {
          token.id = dbUser.id;
          token.provider = account.provider;
        }
      }
      return token;
    },
    async session({ session, token }: any) {
      if (token && session.user) {
        (session.user as any).id = token.id;
        (session.user as any).provider = token.provider;
      }
      return session;
    },
  },
  pages: {
    signIn: "/auth/signin",
  },
  session: {
    strategy: "jwt" as const,
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  jwt: {
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  debug: true,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
