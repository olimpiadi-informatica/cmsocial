import { Button } from "./button";

export function ChangeEmailVerification({ origin, token }: { origin: string; token: string }) {
  return (
    <div>
      <p>Ciao,</p>
      <p>
        per completare il cambio del tuo indirizzo email su training.olinfo.it, ti chiediamo di
        verificare il nuovo indirizzo. Clicca sul pulsante qui sotto per confermarlo:
      </p>
      <Button
        url={`${origin}/auth/callback/credential?token=${encodeURIComponent(token)}&flow=change-email-verification`}
        text="Verifica nuova email"
      />
      <p>
        Il link sarà valido solo per 60 minuti. Se non hai richiesto tu il cambio, ignora
        semplicemente questa email.
      </p>
    </div>
  );
}
