"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";

import { auth } from "~/lib/auth";
import { getAuthError } from "~/lib/auth/errors";
import { isTheme, type Theme } from "~/lib/theme";
import { getSessionUser } from "~/lib/user";

export async function updateTheme(theme: Theme): Promise<MessageDescriptor | undefined> {
  const user = await getSessionUser();
  if (!user) return msg`Utente non autenticato`;

  if (!isTheme(theme)) return msg`Tema non valido`;

  try {
    await auth.api.updateUser({
      headers: await headers(),
      body: { theme },
    });
  } catch (err) {
    return getAuthError(err);
  }

  revalidatePath("/", "layout");
}
