import type { User } from "better-auth";

import { deleteUser as deleteCmsUser, deleteTerryUser } from "~/lib/api/auth";
import { deleteForumUser } from "~/lib/forum/admin";
import { outLogger } from "~/lib/logger";

type UserData = {
  cmsId: number;
  username: string;
};

export async function cleanupDeletedUser(user: UserData) {
  const results = await Promise.allSettled([
    deleteCmsUser(user.cmsId),
    deleteTerryUser(user.username),
    deleteForumUser(user.username),
  ]);
  for (const result of results) {
    if (result.status === "rejected") {
      outLogger.error("Error deleting user data", { user, error: result.reason });
    }
  }
}

export async function afterDeleteUser(user: User) {
  const socialUser = user as User & Partial<UserData>;
  if (socialUser.cmsId == null || !socialUser.username) return;
  await cleanupDeletedUser({ cmsId: socialUser.cmsId, username: socialUser.username });
}
