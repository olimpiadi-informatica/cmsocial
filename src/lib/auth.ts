import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { type BetterAuthOptions, betterAuth } from "better-auth/minimal";
import { nextCookies } from "better-auth/next-js";
import { admin, captcha, genericOAuth, username } from "better-auth/plugins";

import { beforeHook } from "~/lib/auth/hooks";
import { authLogger } from "~/lib/logger";

import { passwordHash, passwordVerify } from "./api/crypto";
import { userExtraFields } from "./auth/extra-fields";
import { legacyCookieHook } from "./auth/legacy-cookie";
import { ac, roles } from "./auth/permissions";
import { cmsDb } from "./db";
import * as schema from "./db/schema-auth";
import {
  sendChangeEmailConfirmation,
  sendDeleteAccountVerification,
  sendResetPassword,
  sendVerificationEmail,
} from "./email";
import { afterDeleteUser } from "./user-deletion";

export const auth = betterAuth({
  baseURL:
    process.env.NODE_ENV === "development"
      ? {
          allowedHosts: ["localhost:3000"],
          protocol: "http",
        }
      : {
          allowedHosts: ["training.olinfo.it", "training-staging.olinfo.it"],
          protocol: "https",
        },
  basePath: "/auth",
  logger: authLogger,
  database: drizzleAdapter(cmsDb, {
    provider: "pg",
    schema: {
      ...schema,
      users: schema.socialUsers,
    },
    usePlural: true,
  }),
  socialProviders: {
    github: {
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    },
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30,
  },
  account: {
    accountLinking: {
      enabled: true,
      allowDifferentEmails: true,
    },
  },
  emailAndPassword: {
    enabled: true,
    password: { hash: passwordHash, verify: passwordVerify },
    sendResetPassword,
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail,
  },
  user: {
    changeEmail: {
      enabled: true,
      sendChangeEmailConfirmation,
    },
    deleteUser: {
      enabled: true,
      sendDeleteAccountVerification,
      afterDelete: afterDeleteUser,
    },
    additionalFields: userExtraFields,
  },
  hooks: {
    before: beforeHook,
    after: legacyCookieHook,
  },
  plugins: [
    admin({
      ac,
      roles,
      defaultRole: "unverified",
    }),
    captcha({
      provider: "google-recaptcha",
      secretKey: process.env.CAPTCHA_SECRET_KEY!,
      endpoints: [
        "/sign-up/email",
        "/request-password-reset",
        "/forget-password",
        "/change-email",
        "/delete-user",
      ],
    }),
    genericOAuth({
      config: [
        {
          providerId: "olimanager",
          clientId: process.env.OLIMANAGER_CLIENT_ID!,
          clientSecret: process.env.OLIMANAGER_CLIENT_SECRET!,
          discoveryUrl: "https://olimpiadi-scientifiche.it/o/.well-known/openid-configuration",
          scopes: ["openid", "profile", "email"],
          pkce: true,
        },
      ],
    }),
    username({
      minUsernameLength: 3,
      maxUsernameLength: 39,
      usernameNormalization: false,
    }),
    nextCookies(),
  ],
} satisfies BetterAuthOptions);
