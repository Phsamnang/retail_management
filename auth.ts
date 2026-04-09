import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        identifier: { label: 'Username or Email', type: 'text' },
        password: { label: 'Password', type: 'password' },
        loginType: { label: 'Login Type', type: 'text' }, // "admin" | "customer"
      },
      async authorize(credentials) {
        const { identifier, password, loginType } = credentials as {
          identifier: string;
          password: string;
          loginType: string;
        };

        if (!identifier || !password) return null;

        if (loginType === 'admin') {
          const user = await prisma.user.findUnique({ where: { username: identifier } });
          if (!user || user.role !== 'admin') return null;
          const valid = await bcrypt.compare(password, user.password);
          if (!valid) return null;
          return {
            id: String(user.id),
            name: user.name,
            email: user.email,
            role: 'admin',
            username: user.username ?? identifier,
          };
        } else {
          const user = await prisma.user.findUnique({ where: { email: identifier } });
          if (!user || user.role !== 'customer') return null;
          const valid = await bcrypt.compare(password, user.password);
          if (!valid) return null;
          return {
            id: String(user.id),
            name: user.name,
            email: user.email,
            role: 'customer',
            username: undefined,
          };
        }
      },
    }),
  ],
  session: { strategy: 'jwt' },
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role: string }).role;
        token.username = (user as { username?: string }).username;
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = token.id as string;
      session.user.role = token.role as string;
      session.user.username = token.username as string | undefined;
      return session;
    },
  },
  pages: {
    signIn: '/login',
  },
});
