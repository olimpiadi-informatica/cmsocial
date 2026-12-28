"use client";

import { useRef } from "react";

import { msg } from "@lingui/core/macro";
import { Trans, useLingui } from "@lingui/react/macro";
import { Form, SubmitButton, TextField } from "@olinfo/react-components";
import { TriangleAlert } from "lucide-react";

import { H2 } from "~/components/header";
import { ReCaptcha, type ReCaptchaInner } from "~/components/recaptcha";

import { deleteUser } from "./actions";

const CORRECT_CONFIRMATION = msg`Voglio cancellare il mio account`;

export function DeleteForm({ captchaKey }: { captchaKey: string }) {
  const { t } = useLingui();
  const captchaRef = useRef<ReCaptchaInner>(null);

  const submit = async () => {
    const err = await deleteUser(captchaRef.current?.getValue());
    if (err) {
      captchaRef.current?.reset();
      throw new Error(t(err));
    }
    await new Promise(() => {});
  };

  return (
    <Form onSubmit={submit}>
      <H2 className="text-error">
        <Trans>Eliminazione account</Trans>
      </H2>
      <div className="w-full my-2">
        <Trans>Per continuare, inserisci la frase di conferma:</Trans>
      </div>
      <div className="text-center font-mono text-sm select-none mb-4">
        {t(CORRECT_CONFIRMATION)}
      </div>
      <TextField
        label={t`Frase di conferma`}
        field="confirmation"
        placeholder={t`Inserisci la frase di conferma`}
      />
      <div className="mx-auto mt-4">
        <ReCaptcha ref={captchaRef} captchaKey={captchaKey} />
      </div>
      {({ confirmation }) => (
        <SubmitButton className="btn-error" disabled={confirmation !== t(CORRECT_CONFIRMATION)}>
          <Trans>Elimina account</Trans>
        </SubmitButton>
      )}
      <div className="mt-4">
        <TriangleAlert size={18} className="inline-block text-error mr-2 mb-1" />
        <Trans>Attenzione! Questa azione è irreversibile.</Trans>
      </div>
    </Form>
  );
}
