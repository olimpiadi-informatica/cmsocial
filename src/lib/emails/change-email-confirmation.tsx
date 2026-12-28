import { Button } from "./button";

export function ChangeEmailConfirmation({
  origin,
  token,
  newEmail,
}: {
  origin: string;
  token: string;
  newEmail: string;
}) {
  return (
    <div>
      <p>Ciao,</p>
      <p>
        abbiamo ricevuto una richiesta per cambiare l'indirizzo email del tuo account su
        training.olinfo.it in <strong>{newEmail}</strong>.
      </p>
      <p>
        Per confermare la richiesta, clicca sul pulsante qui sotto. Dopo la conferma ti invieremo
        un'email di verifica al nuovo indirizzo.
      </p>
      <Button
        url={`${origin}/auth/callback/credential?token=${encodeURIComponent(token)}&flow=change-email-confirmation`}
        text="Conferma cambio email"
      />
      <p>
        Il link sarà valido solo per 60 minuti. Se non hai richiesto tu il cambio, ignora
        semplicemente questa email.
      </p>
    </div>
  );
}
