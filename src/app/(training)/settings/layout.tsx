import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { loadLocale } from "~/lib/locale";
import { getSessionUser } from "~/lib/user";

import { LayoutClient } from "./layout-client";

export const metadata: Metadata = {
  title: "Training - Impostazioni",
};

type Props = {
  children: ReactNode;
};

export default async function Layout({ children }: Props) {
  await loadLocale();
  const user = await getSessionUser();

  if (!user) {
    redirect(`/login?redirect=${encodeURIComponent("/settings")}`);
  }

  return <LayoutClient user={user}>{children}</LayoutClient>;
}
