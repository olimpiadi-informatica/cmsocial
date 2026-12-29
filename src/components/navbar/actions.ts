"use server";

import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";

import type { MessageDescriptor } from "@lingui/core";

import { auth } from "~/lib/auth";
import { getAuthError } from "~/lib/auth/errors";
import { getSessionUser } from "~/lib/user";

export async function changeLanguage(lang: string): Promise<void> {
  (await cookies()).set("lang", lang, { maxAge: 31536000 });
  revalidatePath("/", "layout");
}

export async function logout(): Promise<MessageDescriptor | undefined> {
  const user = await getSessionUser();

  try {
    if (user?.impersonatedBy) {
      await auth.api.stopImpersonating({ headers: await headers() });
    } else {
      await auth.api.signOut({ headers: await headers() });
    }
  } catch (err) {
    return getAuthError(err);
  }
}
