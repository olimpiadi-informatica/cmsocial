import { randomBytes } from "node:crypto";

import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import { and, count, eq, gt, sql } from "drizzle-orm";
import { isString } from "es-toolkit";

import { cmsDb } from "~/lib/db";
import { files, participations, submissions } from "~/lib/db/schema-cms";
import { logger } from "~/lib/logger";
import { getSessionUser } from "~/lib/user";

import { sendSubmission } from "./evaluation";
import { saveFile } from "./file";
import { getTask, getTaskLanguages } from "./task";

export async function submit(
  taskName: string,
  language: string | null,
  formData: FormData,
): Promise<
  { submissionId: number; error?: never } | { submissionId?: never; error: MessageDescriptor }
> {
  const user = await getSessionUser();
  if (!user) return { error: msg`Utente non autenticato` };

  const task = await getTask(taskName);
  if (!task) return { error: msg`Task non trovato` };

  // Best-effort early check, so that requests already over the limit do not upload files.
  if (await hasRecentSubmissions(cmsDb, task.id, user.cmsId)) {
    return { error: msg`Sottoposizioni troppo frequenti` };
  }

  if (task.taskType !== "OutputOnly") {
    if (!language) return { error: msg`Linguaggio mancante` };

    const allowedLanguages = await getTaskLanguages(taskName);
    if (!Object.keys(allowedLanguages).includes(language)) {
      return { error: msg`Linguaggio non consentito per questo task` };
    }
  }

  const submissionFiles: Record<string, string> = {};
  const sizeLimit = task.taskType === "OutputOnly" ? 75_000_000 : 100_000;

  for (const file of task.submissionFormat) {
    const content = formData.get(file);
    if (!content) return { error: msg`File mancante` };

    const size = isString(content) ? content.length : content.size;
    if (size > sizeLimit) return { error: msg`File troppo grande` };

    const buffer = isString(content)
      ? Buffer.from(content)
      : Buffer.from(await content.arrayBuffer());
    try {
      submissionFiles[file] = await saveFile(
        buffer,
        `Submission file ${file} sent by ${user.username} at ${Date.now()}.`,
      );
    } catch (err) {
      logger.error("Failed to save file", err);
      return { error: msg`Errore durante il salvataggio del file` };
    }
  }

  let submissionId: number;
  try {
    const result = await cmsDb.transaction(
      async (
        tx,
      ): Promise<{ submissionId: number; error?: never } | { error: MessageDescriptor }> => {
        // Serialize submissions of the same user and task: the rate-limit
        // check and the insert must run in the same transaction, under a
        // lock, otherwise concurrent requests can both pass the check.
        await tx.execute(
          sql`SELECT pg_advisory_xact_lock(hashtextextended(${`${user.cmsId}:${task.id}`}, 0))`,
        );

        if (await hasRecentSubmissions(tx, task.id, user.cmsId)) {
          return { error: msg`Sottoposizioni troppo frequenti` };
        }

        const participationId = tx
          .select({ id: participations.id })
          .from(participations)
          .where(
            and(
              eq(participations.userId, user.cmsId),
              eq(participations.contestId, Number(process.env.CMS_CONTEST_ID)),
            ),
          );

        const opaqueId = randomBytes(8).readBigUInt64BE() >> 1n;

        const [submission] = await tx
          .insert(submissions)
          .values({
            opaqueId,
            participationId: sql`${participationId}`,
            taskId: task.id,
            timestamp: sql`NOW()`,
            language,
            comment: "",
            official: true,
          })
          .returning();

        await tx.insert(files).values(
          Object.entries(submissionFiles).map(([filename, digest]) => ({
            submissionId: submission.id,
            filename,
            digest,
          })),
        );

        return { submissionId: submission.id };
      },
    );

    if (result.error) return result;
    submissionId = result.submissionId;
  } catch (err) {
    logger.error("Failed to insert submission", err);
    return { error: msg`Errore durante l'invio della sottoposizione` };
  }

  try {
    await sendSubmission(submissionId);
  } catch (err) {
    logger.error("Failed to notify EvaluationService", err);
  }

  return { submissionId };
}

async function hasRecentSubmissions(
  db: Omit<typeof cmsDb, "$client">,
  taskId: number,
  userId: number,
) {
  const [res] = await db
    .select({ count: count() })
    .from(submissions)
    .innerJoin(participations, eq(participations.id, submissions.participationId))
    .where(
      and(
        eq(submissions.taskId, taskId),
        eq(participations.userId, userId),
        gt(submissions.timestamp, sql`NOW() - INTERVAL '1 minute'`),
      ),
    );
  return res.count >= 4;
}
