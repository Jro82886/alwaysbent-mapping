import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

export const authOptions = {
  providers: [
    Credentials({
      id: "guest",
      name: "Guest",
      credentials: {},
      async authorize() {
        return { id: "guest", name: "Guest User" };
      },
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET,
  callbacks: {
    async redirect({ baseUrl }: { baseUrl: string }) {
      return `${baseUrl}/map`; // after login, land on /map
    },
    async session({ session, token }: { session: any; token: any }) {
      session.user = { id: token.sub, name: "Guest User" };
      return session;
    },
    async jwt({ token }: { token: any }) {
      token.name = "Guest User";
      return token;
    },
  },
} satisfies Parameters<typeof NextAuth>[0];

export default NextAuth(authOptions);