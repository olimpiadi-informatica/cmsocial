"use client";

import { useRef } from "react";

import { Trans, useLingui } from "@lingui/react/macro";
import { EmailField, Form, SubmitButton } from "@olinfo/react-components";

import { H2 } from "~/components/header";
import { ReCaptcha, type ReCaptchaInner } from "~/components/recaptcha";

import { changeEmail } from "./actions";

export function ChangeEmailForm({ captchaKey }: { captchaKey: string }) {
  const { t } = useLingui();
  const captchaRef = useRef<ReCaptchaInner>(null);

  const submit = async (data: { newEmail: string }) => {
    const err = await changeEmail(data.newEmail, captchaRef.current?.getValue());
    if (err) {
      captchaRef.current?.reset();
      throw new Error(t(err));
    }
    await new Promise(() => {});
  };

  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-sm mx-auto">
      <H2>
        <Trans>Modifica email</Trans>
      </H2>
      <Form onSubmit={submit}>
        <EmailField field="newEmail" label={t`Nuova email`} />
        <div className="mx-auto mt-4">
          <ReCaptcha ref={captchaRef} captchaKey={captchaKey} />
        </div>
        <SubmitButton>
          <Trans>Cambia email</Trans>
        </SubmitButton>
      </Form>
    </div>
  );
}
