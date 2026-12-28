"use client";

import { useRef } from "react";

import { msg } from "@lingui/core/macro";
import { Trans, useLingui } from "@lingui/react/macro";
import { Button, Form, Modal, SubmitButton, TextField } from "@olinfo/react-components";
import { Trash2, TriangleAlert } from "lucide-react";

import { deleteUserByAdmin } from "./actions";

export const CONFIRMATION = msg`Voglio cancellare questo account`;

export function DeleteUserButton({ userId }: { userId: string }) {
  const { t } = useLingui();
  const modalRef = useRef<HTMLDialogElement>(null);
  const confirmationPhrase = t(CONFIRMATION);

  const submit = async () => {
    const err = await deleteUserByAdmin(userId);
    if (err) throw new Error(t(err));
    await new Promise(() => {});
  };

  return (
    <>
      <Button className="btn-error" onClick={() => modalRef.current?.showModal()} icon={Trash2}>
        <Trans>Elimina account</Trans>
      </Button>
      <Modal ref={modalRef} title={t`Eliminazione account`}>
        <Form onSubmit={submit} className="!max-w-none">
          <div className="w-full my-2">
            <Trans>Per continuare, inserisci la frase di conferma:</Trans>
          </div>
          <div className="text-center font-mono text-sm select-none mb-4">{confirmationPhrase}</div>
          <TextField
            label={t`Frase di conferma`}
            field="confirmation"
            placeholder={t`Inserisci la frase di conferma`}
          />
          {({ confirmation }) => (
            <SubmitButton className="btn-error" disabled={confirmation !== confirmationPhrase}>
              <Trans>Elimina account</Trans>
            </SubmitButton>
          )}
          <div className="mt-4">
            <TriangleAlert size={18} className="inline-block text-error mr-2 mb-1" />
            <Trans>Attenzione! Questa azione è irreversibile.</Trans>
          </div>
        </Form>
      </Modal>
    </>
  );
}
