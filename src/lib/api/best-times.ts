import { cache } from "react";

import { and, asc, eq } from "drizzle-orm";
import { groupBy, sortBy } from "es-toolkit";

import { cmsDb } from "~/lib/db";
import { socialUsers, taskBestTimes, tasks, users } from "~/lib/db/schema";

export type BestTimeTask = {
  name: string;
  title: string;
  time: number;
};

export type BestTimesUser = {
  id: number;
  username: string;
  name: string;
  image: string;
  rank: number;
  tasks: BestTimeTask[];
};

export type BestTimesRanking = {
  users: BestTimesUser[];
  userCount: number;
};

export const getUserBestTimes = cache(async (userId: number): Promise<BestTimeTask[]> => {
  const records = await cmsDb
    .select({
      name: tasks.name,
      title: tasks.title,
      time: taskBestTimes.time,
    })
    .from(taskBestTimes)
    .innerJoin(tasks, eq(tasks.id, taskBestTimes.taskId))
    .where(
      and(
        eq(taskBestTimes.userId, userId),
        eq(taskBestTimes.tiedCount, 1),
        eq(tasks.contestId, Number(process.env.CMS_CONTEST_ID)),
      ),
    )
    .orderBy(asc(tasks.title));
  return records;
});

export const getBestTimesRanking = cache(
  async (page: number, pageSize: number): Promise<BestTimesRanking> => {
    if (pageSize > 100) {
      throw new Error("pageSize must be less than or equal to 100");
    }

    const records = await cmsDb
      .select({
        userId: users.id,
        username: users.username,
        name: socialUsers.name,
        image: socialUsers.image,
        taskName: tasks.name,
        taskTitle: tasks.title,
        time: taskBestTimes.time,
        tiedCount: taskBestTimes.tiedCount,
      })
      .from(taskBestTimes)
      .innerJoin(tasks, eq(tasks.id, taskBestTimes.taskId))
      .innerJoin(users, eq(users.id, taskBestTimes.userId))
      .innerJoin(socialUsers, eq(socialUsers.cmsId, users.id))
      .where(eq(tasks.contestId, Number(process.env.CMS_CONTEST_ID)))
      .orderBy(asc(taskBestTimes.time));

    const toTask = (r: (typeof records)[number]): BestTimeTask => ({
      name: r.taskName,
      title: r.taskTitle,
      time: r.time,
    });

    const byUser = groupBy(
      records.filter((r) => r.tiedCount === 1),
      (r) => r.userId,
    );
    const sortedUsers = sortBy(
      Object.values(byUser).map((rows) => ({
        id: rows[0].userId,
        username: rows[0].username,
        name: rows[0].name,
        image: rows[0].image,
        tasks: rows.map(toTask).reverse(),
      })),
      [(u) => -u.tasks.length, (u) => u.username.toLowerCase()],
    );

    let rank = 0;
    let previousCount = -1;
    const rankedUsers = sortedUsers.map((user, i) => {
      if (user.tasks.length !== previousCount) {
        rank = i + 1;
        previousCount = user.tasks.length;
      }
      return { ...user, rank };
    });

    return {
      users: rankedUsers.slice((page - 1) * pageSize, page * pageSize),
      userCount: rankedUsers.length,
    };
  },
);
