"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import { eq } from "drizzle-orm";

import { auth } from "~/lib/auth";
import { getAuthError } from "~/lib/auth/errors";
import { cmsDb } from "~/lib/db";
import { socialUsers } from "~/lib/db/schema";
import { logger } from "~/lib/logger";
import { getSessionUser, hasPermission } from "~/lib/user";
import { cleanupDeletedUser } from "~/lib/user-deletion";

export async function impersonate(userId: string) {
  "use server";

  try {
    await auth.api.impersonateUser({
      headers: await headers(),
      body: { userId },
    });
  } catch (err) {
    return getAuthError(err);
  }
}

export async function deleteUserByAdmin(userId: string): Promise<MessageDescriptor | undefined> {
  const me = await getSessionUser();
  if (!me) return msg`Utente non autenticato`;
  if (me.id === userId) return msg`Accesso negato`;
  if (!(await hasPermission("user", "delete"))) return msg`Accesso negato`;

  const [target] = await cmsDb
    .select({ cmsId: socialUsers.cmsId, username: socialUsers.username })
    .from(socialUsers)
    .where(eq(socialUsers.id, userId))
    .limit(1);
  if (!target) return msg`Utente non trovato`;

  logger.warn("Admin deleting user", { adminId: me.id, userId, target });

  try {
    await auth.api.removeUser({
      headers: await headers(),
      body: { userId },
    });
  } catch (err) {
    return getAuthError(err);
  }

  await cleanupDeletedUser(target);

  revalidatePath("/", "layout");
  const messageId = msg`Account eliminato con successo!`.id;
  redirect(`/?notify=${encodeURIComponent(messageId)}`);
}
