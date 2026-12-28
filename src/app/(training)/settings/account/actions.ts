"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";

import { auth } from "~/lib/auth";
import { getAuthError } from "~/lib/auth/errors";
import { getSessionUser } from "~/lib/user";

export async function changeEmail(
  newEmail: string,
  recaptchaResponse: string | undefined | null,
): Promise<MessageDescriptor | undefined> {
  const user = await getSessionUser();
  if (!user) return msg`Utente non autenticato`;
  if (!user.emailVerified) {
    return msg`Prima di modificare l'email devi verificare l'indirizzo attuale.`;
  }
  if (!recaptchaResponse) return msg`Captcha non valido`;

  const email = newEmail.trim();
  if (email.toLowerCase() === user.email.toLowerCase()) {
    return msg`Email uguale alla precedente`;
  }

  const headersWithCaptcha = new Headers(await headers());
  headersWithCaptcha.set("x-captcha-response", recaptchaResponse);

  try {
    await auth.api.changeEmail({
      headers: headersWithCaptcha,
      body: {
        newEmail: email,
      },
    });
  } catch (err) {
    return getAuthError(err);
  }

  const messageId =
    msg`Ti abbiamo inviato un'email al tuo attuale indirizzo di posta con le prossime istruzioni.`
      .id;
  redirect(`/settings/account?notify=${encodeURIComponent(messageId)}`);
}

export async function changePassword(
  currentPassword: string,
  newPassword: string,
): Promise<MessageDescriptor | undefined> {
  const user = await getSessionUser();
  if (!user) return msg`Utente non autenticato`;

  try {
    await auth.api.changePassword({
      headers: await headers(),
      body: {
        newPassword,
        currentPassword,
        revokeOtherSessions: true,
      },
    });
  } catch (err) {
    return getAuthError(err);
  }

  const messageId = msg`Password modificata con successo`.id;
  redirect(`/user/${user.username}?notify=${encodeURIComponent(messageId)}`);
}

export async function linkAccount(provider: string) {
  let url: string;
  try {
    const messageId = msg`Account collegato con successo!`.id;

    const resp = await auth.api.linkSocialAccount({
      headers: await headers(),
      body: {
        provider,
        callbackURL: `/?notify=${encodeURIComponent(messageId)}`,
      },
    });
    url = resp.url;
  } catch (err) {
    return getAuthError(err);
  }

  redirect(url);
}

export async function unlinkAccount(providerId: string) {
  try {
    const accounts = await auth.api.listUserAccounts({
      headers: await headers(),
    });
    const account = accounts.find((a) => a.providerId === providerId);
    if (!account) {
      throw new Error("Account non trovato");
    }
    await auth.api.unlinkAccount({
      headers: await headers(),
      body: { accountId: account.id },
    });
  } catch (err) {
    return getAuthError(err);
  }

  revalidatePath("/", "layout");
  const messageId = msg`Account scollegato con successo!`.id;
  redirect(`/?notify=${encodeURIComponent(messageId)}`);
}
