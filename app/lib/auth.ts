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

const providers = [];

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    })
  );
}

if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) {
  providers.push(
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
    })
  );
}

export const authOptions = {
  providers,
  session: {
    strategy: 'jwt' as const,
  },
  pages: {
    signIn: '/auth/signin',
  },
  callbacks: {
    async signIn({ user, account }: any) {
      // Skip database operations if no OAuth providers configured
      if (providers.length === 0) {
        return true;
      }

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
      // Skip database operations if no OAuth providers configured
      if (providers.length === 0) {
        return token;
      }

      try {
        if (user && user.email) {
          const dbUser = await AuthService.getUserByEmail(user.email);
          if (dbUser) {
            token.id = dbUser.id;
          }
        }
      } catch (error) {
        console.error('JWT Error:', error);
      }
      return token;
    },
    async session({ session, token }: any) {
      // Skip database operations if no OAuth providers configured
      if (providers.length === 0) {
        return session;
      }

      try {
        if (token.id) {
          session.user.id = token.id;
        }
      } catch (error) {
        console.error('Session Error:', error);
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
  debug: process.env.NODE_ENV === 'development',
};
