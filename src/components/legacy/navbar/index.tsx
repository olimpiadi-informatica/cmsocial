import type { ReactNode } from "react";

import { Trans, useLingui } from "@lingui/react/macro";

import { LegacyIcon, type LegacyIconName } from "~/components/legacy/icon";
import { Link } from "~/components/link";
import type { User } from "~/lib/auth/types";

import { LegacyDropdown, LegacyLocaleDropdown, LegacyLogoutButton } from "./client";
import styles from "./legacy-navbar.module.css";

export function LegacyNavbar({ user }: { user?: User }) {
  const { t } = useLingui();

  return (
    <nav className={styles.navbar}>
      <div className={styles.container}>
        <div className={styles.header}>
          <Link href="/" className={styles.brand} aria-label={t`Home`}>
            <LegacyIcon name="home" className={styles.brandIcon} />
          </Link>
          <label className={styles.toggleButton} aria-label={t`Menu`}>
            <input type="checkbox" className={styles.toggleCheckbox} />
            <span className={styles.toggleBar} />
            <span className={styles.toggleBar} />
            <span className={styles.toggleBar} />
          </label>
        </div>
        <div className={styles.collapse}>
          <ul className={styles.nav}>
            <LegacyDropdown
              trigger={
                <>
                  <LegacyIcon name="archive" className={styles.navIcon} />
                  <Trans>Archivio task e quiz</Trans>
                  <span className={styles.caret} />
                </>
              }>
              <SubmenuLink href="/tasks/1" icon="list-ol">
                <Trans>Tutti i task</Trans>
              </SubmenuLink>
              <SubmenuLink href="/tasks/techniques" icon="rocket">
                <Trans>Task per tecnica</Trans>
              </SubmenuLink>
              <SubmenuLink href="/tasks/events" icon="trophy">
                <Trans>Task per evento</Trans>
              </SubmenuLink>
              <SubmenuLink href="/algobadge" icon="pencil">
                <Trans>Lezioni</Trans>
              </SubmenuLink>
              <SubmenuLink href="/guida" icon="pencil">
                <Trans>Materiale</Trans>
              </SubmenuLink>
              <SubmenuLink href="/scolastiche" icon="pencil">
                <Trans>Quiz</Trans>
              </SubmenuLink>
            </LegacyDropdown>
            <li className={styles.item}>
              <Link href="/ranking/1" className={styles.toggle}>
                <LegacyIcon name="trophy" className={styles.navIcon} />
                <Trans>Classifica</Trans>
              </Link>
            </li>
            <li className={styles.item}>
              <a href="https://forum.olinfo.it" className={styles.toggle}>
                <LegacyIcon name="comments" className={styles.navIcon} />
                <Trans>Forum</Trans>
              </a>
            </li>
          </ul>
          <ul className={styles.navRight}>
            {user ? (
              <LegacyDropdown
                align="right"
                trigger={
                  <>
                    <LegacyIcon name="user" className={styles.navIcon} />
                    <span>{user.username}</span>
                    <span className={styles.caret} />
                  </>
                }>
                <li className={styles.menuItem}>
                  <Link href={`/user/${user.username}`} className={styles.menuLink}>
                    <LegacyIcon name="list-ol" className={styles.menuIcon} />
                    <Trans>Profilo</Trans>
                  </Link>
                </li>
                <li className={styles.menuItem}>
                  <Link href="/settings" className={styles.menuLink}>
                    <LegacyIcon name="cog" className={styles.menuIcon} />
                    <Trans>Impostazioni</Trans>
                  </Link>
                </li>
                <li className={styles.menuDivider} />
                <LegacyLogoutButton />
              </LegacyDropdown>
            ) : (
              <li className={styles.item}>
                <Link href="/login" className={styles.toggle}>
                  <LegacyIcon name="sign-in" className={styles.navIcon} />
                  <Trans>Accedi / Registrati</Trans>
                </Link>
              </li>
            )}
            <LegacyLocaleDropdown />
          </ul>
        </div>
      </div>
    </nav>
  );
}

function SubmenuLink({
  href,
  icon,
  children,
}: {
  href: string;
  icon: LegacyIconName;
  children: ReactNode;
}) {
  return (
    <li className={styles.menuItem}>
      <Link href={href} className={styles.menuLink}>
        <LegacyIcon name={icon} className={styles.menuIcon} />
        <span>{children}</span>
      </Link>
    </li>
  );
}
