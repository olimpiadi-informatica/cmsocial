"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";

import { auth } from "~/lib/auth";
import { getAuthError } from "~/lib/auth/errors";
import { logger } from "~/lib/logger";
import { getSessionUser } from "~/lib/user";

export async function deleteUser(
  recaptchaResponse: string | undefined | null,
): Promise<MessageDescriptor | undefined> {
  const user = await getSessionUser();
  if (!user) return msg`Utente non autenticato`;
  if (!recaptchaResponse) return msg`Captcha non valido`;

  logger.info("Request to delete user", { user });

  const requestHeaders = new Headers(await headers());
  requestHeaders.set("x-captcha-response", recaptchaResponse);
  try {
    await auth.api.deleteUser({ headers: requestHeaders, body: {} });
  } catch (err) {
    return getAuthError(err);
  }

  revalidatePath("/", "layout");

  const session = await auth.api.getSession({
    headers: requestHeaders,
    query: { disableCookieCache: true },
  });
  const messageId = session
    ? msg`Controlla la tua casella di posta per completare l'eliminazione dell'account.`.id
    : msg`Account eliminato con successo!`.id;
  redirect(`/?notify=${encodeURIComponent(messageId)}`);
}
