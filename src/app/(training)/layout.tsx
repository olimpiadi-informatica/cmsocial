import type { ReactNode } from "react";

import { LegacyNavbar } from "~/components/legacy/navbar";
import { loadLocale } from "~/lib/locale";
import { getTheme } from "~/lib/theme";
import { getSessionUser } from "~/lib/user";

import { LayoutClient } from "./layout-client";
import { Navbar } from "./navbar";

export default async function Layout({ children }: { children: ReactNode }) {
  await loadLocale();
  const user = await getSessionUser();

  return (
    <>
      {getTheme(user?.theme) === "legacy" ? <LegacyNavbar user={user} /> : <Navbar />}
      <LayoutClient>{children}</LayoutClient>
    </>
  );
}
