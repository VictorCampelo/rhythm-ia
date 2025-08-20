import GoogleProvider from 'next-auth/providers/google';
import GitHubProvider from 'next-auth/providers/github';
import { AuthService } from '@/lib/services/auth-service';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
  }
}

export const authOptions = {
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
  session: {
    strategy: 'jwt' as const,
  },
  pages: {
    signIn: '/auth/signin',
  },
  callbacks: {
    async signIn({ user, account }: any) {
      if (!user.email || !account) {
        return false;
      }
      try {
        const existingUser = await AuthService.getUserByEmail(user.email);
        if (!existingUser) {
          await AuthService.createUser({
            email: user.email,
            name: user.name ?? 'Unknown User',
            image: user.image ?? undefined,
            provider: account.provider,
          });
        }
      } catch (error) {
        console.error('Sign In Error:', error);
        return false;
      }
      return true;
    },
    async jwt({ token, user }: any) {
      if (user && user.email) {
        const dbUser = await AuthService.getUserByEmail(user.email);
        if (dbUser) {
          token.id = dbUser.id;
        }
      }
      return token;
    },
    async session({ session, token }: any) {
      if (token.id) {
        session.user.id = token.id;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
  debug: process.env.NODE_ENV === 'development',
};
