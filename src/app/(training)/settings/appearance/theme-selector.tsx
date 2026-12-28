"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Trans, useLingui } from "@lingui/react/macro";
import { useNotifications } from "@olinfo/react-components";
import clsx from "clsx";
import type { LucideIcon } from "lucide-react";
import { History, Monitor, Moon, Sun } from "lucide-react";

import type { Theme } from "~/lib/theme";
import { applyTheme } from "~/lib/theme-client";

import { updateTheme } from "./actions";

const options: { value: Theme; icon: LucideIcon }[] = [
  { value: "system", icon: Monitor },
  { value: "light", icon: Sun },
  { value: "dark", icon: Moon },
  { value: "legacy", icon: History },
];

export function ThemeSelector({ initialTheme }: { initialTheme: Theme }) {
  const { t } = useLingui();
  const { notifyError } = useNotifications();
  const router = useRouter();
  const [theme, setTheme] = useState(initialTheme);
  const [isPending, startTransition] = useTransition();

  const changeTheme = (next: Theme) => {
    if (next === theme) return;

    const previous = theme;
    setTheme(next);
    applyTheme(next);

    startTransition(async () => {
      const err = await updateTheme(next);
      if (err) {
        setTheme(previous);
        applyTheme(previous);
        notifyError(new Error(t(err)));
        return;
      }
      router.refresh();
    });
  };

  return (
    <fieldset className="w-full" disabled={isPending}>
      <legend className="label-text font-bold text-base-content mb-2 flex items-center gap-2">
        <Trans>Tema</Trans>
        {isPending && <span className="loading loading-spinner loading-xs" />}
      </legend>
      <div className="grid grid-cols-1 gap-1 rounded-box border border-base-content/10 bg-base-200 p-1 md:grid-cols-2">
        {options.map(({ value, icon: Icon }) => (
          <label
            key={value}
            className={clsx(
              "flex items-center gap-3 rounded-lg p-2 cursor-pointer hover:bg-base-content/10",
              isPending && "cursor-wait",
            )}>
            <input
              type="radio"
              name="theme"
              value={value}
              checked={theme === value}
              onChange={() => changeTheme(value)}
              className="radio radio-primary"
            />
            <Icon size={18} className="flex-none" />
            <span>{themeLabel(value)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function themeLabel(theme: Theme) {
  switch (theme) {
    case "system":
      return <Trans>Sistema</Trans>;
    case "light":
      return <Trans>Chiaro</Trans>;
    case "dark":
      return <Trans>Scuro</Trans>;
    case "legacy":
      return <Trans>Vecchio tema</Trans>;
  }
}
