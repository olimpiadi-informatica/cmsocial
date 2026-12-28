import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Trans, useLingui } from "@lingui/react/macro";
import { Avatar, Card, CardBody, Tabs } from "@olinfo/react-components";
import clsx from "clsx";

import { DateTime } from "~/components/date";
import { H1 } from "~/components/header";
import { Link } from "~/components/link";
import { getUserBestTimes } from "~/lib/api/best-times";
import { getSchool } from "~/lib/api/location";
import { getUser } from "~/lib/api/user";
import { loadLocale } from "~/lib/locale";
import { getSessionUser, hasPermission } from "~/lib/user";

import { ActivityGraph } from "./activity-graph";
import { DeleteUserButton } from "./delete";
import { ImpersonateButton } from "./impersonate";
import { Progress } from "./progress";
import { ScrollTo } from "./scroll-to";
import { Stats } from "./stats";
import { BestTimeScores, TaskScores } from "./task-scores";

type MetadataProps = {
  params: Promise<{ username: string }>;
};

type Props = MetadataProps & {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: MetadataProps): Promise<Metadata> {
  const { username } = await params;

  const user = await getUser(username);
  if (!user) return {};

  const title = `Training - Profilo di ${username}`;
  const description = `Lista dei problemi risolti da ${user.firstName} ${user.lastName} (${username}) nella piattaforma di allenamento delle Olimpiadi Italiane di Informatica`;

  const image = {
    url: `${user.image}&s=1200`,
    height: 1200,
    width: 1200,
  };

  return {
    title,
    description,
    openGraph: {
      title,
      type: "profile",
      images: image,
      url: `/user/${username}`,
      description,
      firstName: user.firstName,
      lastName: user.lastName,
      username: user.username,
    },
    twitter: {
      card: "summary_large_image",
      site: "@olimpiadi_info",
      title,
      description,
      images: image,
    },
  };
}

export default async function Page({ params, searchParams }: Props) {
  const { username } = await params;
  const { tab } = await searchParams;
  await loadLocale();
  const { t } = useLingui();

  const user = await getUser(username);
  if (!user) notFound();

  const [me, canImpersonate, canDelete, school, bestTimeTasks] = await Promise.all([
    getSessionUser(),
    hasPermission("user", "impersonate"),
    hasPermission("user", "delete"),
    getSchool(user.institute).catch(() => undefined),
    getUserBestTimes(user.cmsId),
  ]);

  const hasBestTimes = bestTimeTasks.length > 0;
  const showBestTimes = hasBestTimes && tab === "fastest-time";

  return (
    <div className="flex flex-col gap-4">
      <H1 className="sr-only">
        <Trans>Profilo di {username}</Trans>
      </H1>
      <Card>
        <div className="flex m-3">
          <Avatar
            size={256}
            username={user.username}
            url={user.image}
            className="max-sm:mx-auto max-sm:p-4"
          />
        </div>
        <CardBody
          title={
            <>
              {user.username} <UserBadge role={user.role} />
            </>
          }>
          <div>
            {user.firstName} {user.lastName}
          </div>
          {school && <div className="text-sm text-base-content/80">{school}</div>}
          <div className="text-sm text-base-content/80">
            <Trans>
              Utente dal{" "}
              <DateTime date={user.registrationTime} dateStyle="long" timeStyle="hidden" />
            </Trans>
          </div>
          {(canImpersonate || canDelete) &&
            !me?.impersonatedBy &&
            user.username !== me?.username && (
              <div className="mt-auto flex flex-wrap gap-2">
                {canImpersonate && <ImpersonateButton user={user} />}
                {canDelete && <DeleteUserButton userId={user.id} />}
              </div>
            )}
        </CardBody>
      </Card>
      <Card>
        <CardBody title={t`Statistiche`}>
          <Stats user={user} />
        </CardBody>
      </Card>
      <Card className="*:w-full">
        <CardBody title={t`Attività`}>
          <ActivityGraph user={user} />
        </CardBody>
      </Card>
      <Card className="*:w-full">
        <CardBody title={t`Progresso`}>
          <Suspense fallback={<div className="h-64 w-full" />}>
            <Progress user={user} me={me} />
          </Suspense>
        </CardBody>
      </Card>
      <Card>
        <div id="problems" className="scroll-mt-16">
          <CardBody title={t`Problemi`}>
            {hasBestTimes && (
              <Tabs>
                <Link
                  role="tab"
                  className={clsx("tab", !showBestTimes && "tab-active")}
                  href={`/user/${user.username}`}
                  scroll={false}>
                  <Trans>Problemi risolti</Trans>
                </Link>
                <Link
                  role="tab"
                  className={clsx("tab", showBestTimes && "tab-active")}
                  href={`/user/${user.username}?tab=fastest-time`}
                  scroll={false}>
                  <Trans>Problemi risolti con miglior tempo</Trans>
                </Link>
              </Tabs>
            )}
            {showBestTimes ? <BestTimeScores tasks={bestTimeTasks} /> : <TaskScores user={user} />}
          </CardBody>
        </div>
      </Card>
      {tab && <ScrollTo id="problems" />}
    </div>
  );
}

function UserBadge({ role }: { role: "unverified" | "newbie" | "trusted" | "admin" | null }) {
  switch (role) {
    case "admin":
      return (
        <span className="badge badge-error">
          <Trans>Admin</Trans>
        </span>
      );
    case "trusted":
      return (
        <span className="badge badge-info">
          <Trans>Anziano</Trans>
        </span>
      );
    case "newbie":
      return (
        <span className="badge badge-info">
          <Trans>Novizio</Trans>
        </span>
      );
  }
}
