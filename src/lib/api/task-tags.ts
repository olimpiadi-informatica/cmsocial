import { cache } from "react";

import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import { and, asc, desc, eq, sql } from "drizzle-orm";

import { cmsDb } from "~/lib/db";
import { tasks } from "~/lib/db/schema-cms";
import { tags, taskTags } from "~/lib/db/schema-cmsocial";
import { hasPermission } from "~/lib/user";

export type TaskTag = {
  name: string;
  description: string;
  isEvent: boolean;
  canDelete: boolean;
};

export const getTaskTags = cache(
  async (taskName: string, userId: number | undefined, locale: string): Promise<TaskTag[]> => {
    const canRemoveAny = await hasPermission("tag", "remove-any");

    return cmsDb
      .select({
        name: tags.name,
        description: sql<string>`${tags.translations} ->> ${locale}`,
        isEvent: tags.isEvent,
        canDelete: canRemoveAny
          ? sql<boolean>`true`
          : userId == null
            ? sql<boolean>`false`
            : sql<boolean>`${eq(taskTags.addedBy, userId)}`,
      })
      .from(tags)
      .innerJoin(taskTags, eq(taskTags.tagId, tags.id))
      .innerJoin(tasks, eq(tasks.id, taskTags.taskId))
      .where(eq(tasks.name, taskName))
      .orderBy(desc(tags.isEvent), asc(sql<string>`${tags.translations} ->> ${locale}`));
  },
);

export async function addTaskTag(
  userId: number,
  taskName: string,
  tagName: string,
): Promise<MessageDescriptor | undefined> {
  const canAdd = await hasPermission("tag", "add");
  if (!canAdd) return msg`Non sei autorizzato`;

  // The primary key is (task_id, tag_id): adding an existing tag is a
  // duplicate, so make the operation idempotent instead of failing.
  await cmsDb
    .insert(taskTags)
    .values({
      taskId: sql`(SELECT ${tasks.id} FROM ${tasks} WHERE ${eq(tasks.name, taskName)})`,
      tagId: sql`(SELECT ${tags.id} FROM ${tags} WHERE ${eq(tags.name, tagName)})`,
      addedBy: userId,
    })
    .onConflictDoNothing();
}

export async function removeTaskTag(
  userId: number,
  taskName: string,
  tagName: string,
): Promise<MessageDescriptor | undefined> {
  const canRemoveOwn = await hasPermission("tag", "remove-own");
  const canRemoveAny = await hasPermission("tag", "remove-any");
  if (!canRemoveOwn) return msg`Non sei autorizzato`;

  const deleted = await cmsDb
    .delete(taskTags)
    .where(
      and(
        eq(
          taskTags.taskId,
          sql`(SELECT ${tasks.id} FROM ${tasks} WHERE ${eq(tasks.name, taskName)})`,
        ),
        eq(taskTags.tagId, sql`(SELECT ${tags.id} FROM ${tags} WHERE ${eq(tags.name, tagName)})`),
        eq(taskTags.addedBy, userId).if(!canRemoveAny),
      ),
    )
    .returning();

  if (deleted.length === 0) return msg`Tag non trovato`;
}
