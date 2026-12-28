import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Trans, useLingui } from "@lingui/react/macro";
import { Avatar, Menu } from "@olinfo/react-components";

import { H1 } from "~/components/header";
import { Link } from "~/components/link";
import { Pagination } from "~/components/pagination";
import { getBestTimesRanking } from "~/lib/api/best-times";
import { loadLocale } from "~/lib/locale";

import { TaskList } from "../task-list";

export const metadata: Metadata = {
  title: "Training - Ranking soluzioni più veloci",
  description:
    "Classifica delle soluzioni più veloci della piattaforma di allenamento delle Olimpiadi Italiane di Informatica",
};

type Props = {
  params: Promise<{ page: string }>;
};

const pageSize = 20;
const taskPreviewSize = 5;

export default async function Page({ params }: Props) {
  const { page: pageStr } = await params;

  const page = Number(pageStr);

  if (!Number.isInteger(page) || page < 1) notFound();

  const [, { users, userCount }] = await Promise.all([
    loadLocale(),
    getBestTimesRanking(page, pageSize),
  ]);

  const pageCount = Math.max(Math.ceil(userCount / pageSize), 1);
  if (page > pageCount) notFound();

  const { t } = useLingui();

  return (
    <div className="flex flex-col gap-4">
      <H1 className="px-2">
        <Trans>Pagina {page}</Trans>
      </H1>
      <Menu fallback={t`Nessun utente trovato`}>
        {users.map((user) => {
          const remainingTasks = user.tasks.length - taskPreviewSize;
          return (
            <li key={user.id}>
              <details>
                <summary className="flex items-center">
                  <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-4">
                    <div className="min-w-8">{user.rank}</div>
                    <Avatar size={32} username={user.username} url={user.image} />
                    <Link href={`/user/${user.username}`} className="link link-hover truncate">
                      {user.username}
                    </Link>
                    <div className="truncate text-base-content/60 max-sm:hidden">({user.name})</div>
                  </div>
                  <div className="ml-auto font-mono">{user.tasks.length}</div>
                </summary>
                <TaskList
                  tasks={user.tasks.slice(0, taskPreviewSize)}
                  moreHref={
                    remainingTasks > 0 ? `/user/${user.username}?tab=fastest-time` : undefined
                  }
                  moreCount={remainingTasks}
                />
              </details>
            </li>
          );
        })}
      </Menu>
      <Pagination page={page} pageCount={pageCount} />
    </div>
  );
}
