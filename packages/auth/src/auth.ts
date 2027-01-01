import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { prisma } from "database";
export { fromNodeHeaders } from "better-auth/node";
export { toNextJsHandler } from "better-auth/next-js";

export const auth = betterAuth({
  advanced: {
    database: {
      generateId: "uuid"
    }
  },
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: false
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
    github: {
      clientId: process.env.GITHUB_CLIENT_ID as string,
      clientSecret: process.env.GITHUB_CLIENT_SECRET as string
    }
  },
  session: {
    expiresIn: 24 * 60 * 60,
  },
  user: {
    additionalFields: {
      username: {
        type: "string",
        required: false,
      },
    },
    fields: {
      name: "username",
    },
  },
  plugins: [nextCookies()],
});
