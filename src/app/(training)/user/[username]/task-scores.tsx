import { useLingui } from "@lingui/react/macro";

import { Link } from "~/components/link";
import { TaskBadge } from "~/components/task-badge";
import type { BestTimeTask } from "~/lib/api/best-times";
import { getUserScores, type User } from "~/lib/api/user";

export async function TaskScores({ user }: { user: User }) {
  const { t } = useLingui();

  const scores = await getUserScores(user.cmsId, user.username);

  return (
    <div className="sm:columns-2 md:columns-3 lg:columns-4">
      {scores.map((task) => (
        <TaskBadge key={`${task.terry}-${task.name}`} {...task} />
      ))}
      {scores.length === 0 && t`Nessun problema risolto`}
    </div>
  );
}

export function BestTimeScores({ tasks }: { tasks: BestTimeTask[] }) {
  const { t } = useLingui();

  return (
    <div className="sm:columns-2 md:columns-3 lg:columns-4">
      {tasks.map((task) => (
        <div key={task.name} className="my-1 inline-block w-full">
          <Link
            href={`/task/${task.name}`}
            className="inline-block rounded-lg bg-green-400 px-2 py-0.5 text-sm text-success-content">
            {task.title} <span className="align-text-bottom text-xs">({task.time.toFixed(3)})</span>
          </Link>
        </div>
      ))}
      {tasks.length === 0 && t`Nessun problema con il miglior tempo`}
    </div>
  );
}
