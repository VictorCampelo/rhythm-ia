import NextAuth, { NextAuthOptions } from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'
import GitHubProvider from 'next-auth/providers/github'
import { AuthService } from '@/lib/services/auth-service'

console.log("--- [Auth File Loaded] ---");
console.log("GOOGLE_CLIENT_ID definido:", !!process.env.GOOGLE_CLIENT_ID);
console.log("GOOGLE_CLIENT_SECRET definido:", !!process.env.GOOGLE_CLIENT_SECRET);
console.log("NEXTAUTH_URL:", process.env.NEXTAUTH_URL);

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
      console.log("--- [signIn callback] ---");
      console.log("User:", user);
      console.log("Account:", account);

      if (!user.email) {
        console.error("[signIn] Falha: Usuário sem e-mail.");
        return false;
      }

      try {
        const existingUser = await AuthService.getUserByEmail(user.email);
        if (!existingUser) {
          console.log("[signIn] Usuário não existe, criando um novo...");
          await AuthService.createUser({
            email: user.email,
            name: user.name || 'Unknown User',
            image: user.image || undefined,
            provider: account?.provider || 'unknown'
          });
          console.log("[signIn] Novo usuário criado com sucesso.");
        } else {
          console.log("[signIn] Usuário existente encontrado.");
        }
      } catch (error) {
        console.error("[signIn] Erro no banco de dados:", error);
        return false;
      }

      console.log("[signIn] Sucesso, permitindo login.");
      return true;
    },
    async jwt({ token, user, account }: any) {
      console.log("--- [jwt callback] ---");
      console.log("Token de entrada:", token);
      console.log("User de entrada:", user);
      console.log("Account de entrada:", account);

      if (account && user?.email) {
        const dbUser = await AuthService.getUserByEmail(user.email);
        if (dbUser) {
          token.id = dbUser.id;
          token.provider = account.provider;
          console.log("[jwt] Token enriquecido:", token);
        } else {
           console.log("[jwt] Usuário do DB não encontrado para enriquecer token.");
        }
      }
      return token;
    },
    async session({ session, token }: any) {
      console.log("--- [session callback] ---");
      console.log("Sessão de entrada:", session);
      console.log("Token de entrada:", token);

      if (token && session.user) {
        (session.user as any).id = token.id;
        (session.user as any).provider = token.provider;
        console.log("[session] Sessão final:", session);
      }
      return session;
    },
  },
  pages: {
    signIn: '/auth/signin',
  },
  session: {
    strategy: 'jwt' as const,
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  jwt: {
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  debug: true,
}

const handler = NextAuth(authOptions)

export { handler as GET, handler as POST }
