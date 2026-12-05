import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import { and, eq, inArray, ne, sql } from "drizzle-orm";

import { RegistrationStep } from "~/lib/auth/types";
import { cmsDb, terryDb } from "~/lib/db";
import { contests, participations, socialUsers, users } from "~/lib/db/schema";
import {
  terryInputs,
  terryIps,
  terryOutputs,
  terrySources,
  terrySubmissions,
  terryUsers,
  terryUserTasks,
} from "~/lib/db/schema-terry";

const USERNAME_REGEX = /^[\w.]{3,39}$/;
const NAME_REGEX = /^[\p{L}\s'-]{2,32}$/u;

export function checkUsername(username: string | undefined) {
  if (!username || !USERNAME_REGEX.test(username)) return msg`Username non valido`;
}

export function checkName(firstName: string | undefined, lastName: string | undefined) {
  if (!firstName || !NAME_REGEX.test(firstName)) return msg`Nome non valido`;
  if (!lastName || !NAME_REGEX.test(lastName)) return msg`Cognome non valido`;
}

export async function getUsernameVariants(username: string) {
  const users = await cmsDb
    .select({ username: socialUsers.username })
    .from(socialUsers)
    .where(eq(sql`LOWER(${socialUsers.username})`, username.toLowerCase()));
  return users.map((u) => u.username);
}

export async function finalizeRegistration(
  userId: string,
  username: string,
  firstName: string,
  lastName: string,
): Promise<MessageDescriptor | undefined> {
  return await cmsDb.transaction(async (tx): Promise<MessageDescriptor | undefined> => {
    // Lock the social user so that concurrent registrations for the same
    // account are serialized: only the first one creates the CMS user.
    const [socialUser] = await tx
      .select({ registrationStep: socialUsers.registrationStep })
      .from(socialUsers)
      .where(eq(socialUsers.id, userId))
      .for("update");

    if (socialUser?.registrationStep !== RegistrationStep.Profile) {
      return;
    }

    // Serialize registrations that choose the same username, so that the
    // availability check below cannot race with another registration.
    const normalizedUsername = username.toLowerCase();
    await tx.execute(
      sql`SELECT pg_advisory_xact_lock(hashtextextended(${`username:${normalizedUsername}`}, 0))`,
    );

    const [socialUsernameTaken] = await tx
      .select({ id: socialUsers.id })
      .from(socialUsers)
      .where(
        and(
          eq(sql`LOWER(${socialUsers.username})`, normalizedUsername),
          ne(socialUsers.id, userId),
        ),
      )
      .limit(1);
    if (socialUsernameTaken) return msg`Username non disponibile`;

    const contestId = Number(process.env.CMS_CONTEST_ID);
    const [contest] = await tx
      .select({ mainGroupId: contests.mainGroupId })
      .from(contests)
      .where(eq(contests.id, contestId))
      .limit(1);
    if (!contest?.mainGroupId) {
      throw new Error(`Contest ${contestId} has no main_group_id`);
    }

    const [cmsUser] = await tx
      .insert(users)
      .values({
        username,
        firstName,
        lastName,
        password: "",
        preferredLanguages: [],
      })
      .returning({ id: users.id });
    const cmsId = cmsUser.id;

    await tx.insert(participations).values({
      contestId,
      userId: cmsId,
      groupId: contest.mainGroupId,
      delayTime: "00:00:00",
      extraTime: "00:00:00",
      hidden: false,
      unrestricted: false,
    });

    // Updating the social user here (instead of calling auth.api.updateUser)
    // keeps the CMS user creation and the social user update in the same
    // transaction. updateUser uses its own connection, so calling it while
    // this transaction holds the FOR UPDATE lock would deadlock.
    await tx
      .update(socialUsers)
      .set({
        cmsId,
        username,
        name: `${firstName} ${lastName}`,
        role: "newbie",
        registrationStep: RegistrationStep.School,
        // better-auth's updateUser applies the `onUpdate` hook declared on its
        // user model, so mirror it to keep the row consistent.
        updatedAt: new Date(),
      })
      .where(eq(socialUsers.id, userId));
  });
}

export async function getRegistrationStep(userId: string) {
  const [user] = await cmsDb
    .select({ registrationStep: socialUsers.registrationStep })
    .from(socialUsers)
    .where(eq(socialUsers.id, userId));
  return user.registrationStep as RegistrationStep;
}

export async function updateName(
  cmsId: number,
  firstName: string | undefined,
  lastName: string | undefined,
) {
  await cmsDb.update(users).set({ firstName, lastName }).where(eq(users.id, cmsId));
}

export async function deleteUser(cmsId: number) {
  await cmsDb.delete(users).where(eq(users.id, cmsId));
}

export async function deleteTerryUser(username: string) {
  await terryDb.transaction(async (tx) => {
    await tx.delete(terrySubmissions).where(eq(terrySubmissions.token, username));

    const userInputs = tx
      .select({ id: terryInputs.id })
      .from(terryInputs)
      .where(eq(terryInputs.token, username));
    await tx.delete(terrySources).where(inArray(terrySources.input, userInputs));
    await tx.delete(terryOutputs).where(inArray(terryOutputs.input, userInputs));

    await tx.delete(terryInputs).where(eq(terryInputs.token, username));
    await tx.delete(terryUserTasks).where(eq(terryUserTasks.token, username));
    await tx.delete(terryIps).where(eq(terryIps.token, username));
    await tx.delete(terryUsers).where(eq(terryUsers.token, username));
  });
}
