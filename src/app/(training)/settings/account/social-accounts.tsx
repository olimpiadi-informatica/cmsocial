import { Trans } from "@lingui/react/macro";

import { H2 } from "~/components/header";
import { OauthButton } from "~/components/oauth/button";

import { linkAccount, unlinkAccount } from "./actions";

const SOCIAL_PROVIDERS = ["olimanager", "google", "github"] as const;

export function SocialAccounts({ providers }: { providers: string[] }) {
  const nonLinked = SOCIAL_PROVIDERS.filter((provider) => !providers.includes(provider));
  const linked = SOCIAL_PROVIDERS.filter((provider) => providers.includes(provider));

  return (
    <div className="flex flex-col gap-6 w-full">
      {nonLinked.length > 0 && (
        <div className="flex flex-col gap-2">
          <H2>
            <Trans>Collega account</Trans>
          </H2>
          {nonLinked.map((provider) => (
            <OauthButton key={provider} provider={provider} type="link" onClick={linkAccount} />
          ))}
        </div>
      )}
      {linked.length > 0 && (
        <div className="flex flex-col gap-2">
          <H2>
            <Trans>Account collegati</Trans>
          </H2>
          {linked.map((provider) => (
            <OauthButton
              key={provider}
              provider={provider}
              type="unlink"
              onClick={unlinkAccount}
              disabled={providers.length === 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}
