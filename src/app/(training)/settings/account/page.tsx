import { redirect } from "next/navigation";

import { Trans } from "@lingui/react/macro";

import { H2 } from "~/components/header";
import { loadLocale } from "~/lib/locale";
import { getSessionUser, getUserProviders } from "~/lib/user";

import { ChangeEmailForm } from "./change-email-form";
import { PasswordForm } from "./password-form";
import { SocialAccounts } from "./social-accounts";

export default async function Page() {
  await loadLocale();

  const user = await getSessionUser();
  if (!user) {
    redirect(`/login?redirect=${encodeURIComponent("/settings/account")}`);
  }

  const providers = await getUserProviders();
  const hasPasswordAccount = providers.includes("credential");

  return (
    <div className="flex flex-col gap-8 w-full max-w-sm mx-auto lg:max-w-xl">
      <H2>
        <Trans>Gestione account</Trans>
      </H2>
      {hasPasswordAccount && (
        <>
          <PasswordForm />
          <div className="divider my-0" />
        </>
      )}
      <ChangeEmailForm captchaKey={process.env.CAPTCHA_PUBLIC_KEY!} />
      <div className="divider my-0" />
      <SocialAccounts providers={providers} />
    </div>
  );
}
