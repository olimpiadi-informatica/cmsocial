"use client";

import { Trans, useLingui } from "@lingui/react/macro";
import {
  CurrentPasswordField,
  Form,
  NewPasswordField,
  SubmitButton,
} from "@olinfo/react-components";

import { H2 } from "~/components/header";

import { changePassword } from "./actions";

export function PasswordForm() {
  const { t } = useLingui();

  const submit = async (data: { currentPassword: string; newPassword: string }) => {
    const err = await changePassword(data.currentPassword, data.newPassword);
    if (err) throw new Error(t(err));
    await new Promise(() => {});
  };

  return (
    <Form onSubmit={submit} className="lg:max-w-none lg:grid lg:grid-cols-2 lg:gap-x-4">
      <H2 className="lg:col-span-2">
        <Trans>Modifica password</Trans>
      </H2>
      <CurrentPasswordField field="currentPassword" label={t`Vecchia password`} />
      <NewPasswordField field="newPassword" label={t`Nuova password`} minLength={8} />
      <SubmitButton className="lg:col-span-2 lg:justify-self-center">
        <Trans>Modifica password</Trans>
      </SubmitButton>
    </Form>
  );
}
