import { Trans } from "@lingui/react/macro";

import { H2 } from "~/components/header";
import { loadLocale } from "~/lib/locale";
import { getTheme } from "~/lib/theme";
import { getSessionUser } from "~/lib/user";

import { ThemeSelector } from "./theme-selector";

export default async function Page() {
  await loadLocale();

  const user = await getSessionUser();

  return (
    <div className="flex flex-col gap-2 w-full max-w-sm mx-auto md:max-w-xl">
      <H2>
        <Trans>Aspetto</Trans>
      </H2>
      <ThemeSelector initialTheme={getTheme(user?.theme)} />
    </div>
  );
}
