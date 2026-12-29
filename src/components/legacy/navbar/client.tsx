"use client";

import { useRouter } from "next/navigation";
import {
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";

import { Trans, useLingui } from "@lingui/react/macro";
import clsx from "clsx";
import { useSWRConfig } from "swr";

import { LegacyIcon } from "~/components/legacy/icon";
import { changeLanguage, logout } from "~/components/navbar/actions";
import { locales } from "~/lib/locale-types";

import styles from "./legacy-navbar.module.css";

export function LegacyDropdown({
  trigger,
  ariaLabel,
  align = "left",
  children,
}: {
  trigger: ReactNode;
  ariaLabel?: string;
  align?: "left" | "right";
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLLIElement>(null);

  useEffect(() => {
    if (!open) return;

    const close = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const onClick = (event: ReactMouseEvent<HTMLUListElement>) => {
    const target = event.target;
    if (target instanceof Element && target.closest("a, button")) {
      setOpen(false);
    }
  };

  return (
    <li ref={ref} className={clsx(styles.item, open && styles.open)}>
      <button
        type="button"
        className={styles.toggle}
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((value) => !value)}>
        {trigger}
      </button>
      {open && (
        <ul className={clsx(styles.menu, align === "right" && styles.menuRight)} onClick={onClick}>
          {children}
        </ul>
      )}
    </li>
  );
}

export function LegacyLocaleDropdown() {
  const { t, i18n } = useLingui();

  return (
    <LegacyDropdown
      align="right"
      ariaLabel={t`Cambia lingua`}
      trigger={
        <>
          <LegacyIcon name="language" className={styles.navIcon} />
          <span className={styles.caret} />
        </>
      }>
      {locales.map((l) => (
        <li key={l.code} className={styles.menuItem}>
          <button
            type="button"
            className={clsx(styles.menuButton, i18n.locale === l.code && styles.active)}
            onClick={() => changeLanguage(l.code)}>
            {l.label}
          </button>
        </li>
      ))}
    </LegacyDropdown>
  );
}

export function LegacyLogoutButton() {
  const router = useRouter();
  const { mutate } = useSWRConfig();

  const onLogout = async () => {
    const err = await logout();
    if (err) return err;
    router.refresh();
    await mutate(() => true, undefined, { revalidate: true });
  };

  return (
    <li className={styles.menuItem}>
      <button type="button" className={styles.menuButton} onClick={onLogout}>
        <LegacyIcon name="sign-out" className={styles.menuIcon} />
        <Trans>Esci</Trans>
      </button>
    </li>
  );
}
