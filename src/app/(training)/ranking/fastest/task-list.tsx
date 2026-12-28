import { Trans } from "@lingui/react/macro";

import { Link } from "~/components/link";
import type { BestTimeTask } from "~/lib/api/best-times";

type Props = {
  tasks: BestTimeTask[];
  moreHref?: string;
  moreCount?: number;
};

export function TaskList({ tasks, moreHref, moreCount }: Props) {
  return (
    <ul>
      {tasks.map((task) => (
        <li key={task.name}>
          <Link href={`/task/${task.name}/stats`} className="grid-cols-[1fr_auto]">
            <div>
              {task.title} <span className="text-base-content/60">({task.name})</span>
            </div>
            <div className="font-mono text-nowrap">{task.time.toFixed(3)}</div>
          </Link>
        </li>
      ))}
      {moreHref && moreCount && moreCount > 0 && (
        <li>
          <Link href={moreHref} className="font-bold">
            <Trans>Mostra altri {moreCount}</Trans>
          </Link>
        </li>
      )}
    </ul>
  );
}
