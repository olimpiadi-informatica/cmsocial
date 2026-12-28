import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import { APIError } from "better-call";

import type { auth } from "~/lib/auth";
import { logger } from "~/lib/logger";

export const authErrors: Record<keyof typeof auth.$ERROR_CODES | string, MessageDescriptor> = {
  ACCESS_DENIED: msg`Accesso negato`,
  ACCOUNT_ALREADY_LINKED_TO_DIFFERENT_USER: msg`Account associato a un altro utente`,
  ACCOUNT_NOT_FOUND: msg`Account non trovato`,
  ACCOUNT_NOT_LINKED: msg`Email già esistente`,
  BACKUP_CODES_NOT_ENABLED: msg`Codici di backup non abilitati`,
  BANNED_USER: msg`Utente bloccato`,
  COULDNT_UPDATE_YOUR_EMAIL: msg`Email non valida`,
  CREDENTIAL_ACCOUNT_NOT_FOUND: msg`Account non trovato`,
  EMAIL_ALREADY_VERIFIED: msg`Email già verificata`,
  EMAIL_CAN_NOT_BE_UPDATED: msg`L'email non può essere modificata`,
  EMAIL_DOES_NOT_MATCH: msg`L'email non corrisponde a quella dell'account`,
  EMAIL_DOESNT_MATCH: msg`L'email non corrisponde a quella dell'account`,
  EMAIL_IS_THE_SAME: msg`Email uguale alla precedente`,
  EMAIL_MISMATCH: msg`L'email non corrisponde`,
  EMAIL_NOT_VERIFIED: msg`Email non verificata`,
  FAILED_TO_CREATE_SESSION: msg`Errore durante la creazione della sessione`,
  FAILED_TO_CREATE_USER: msg`Errore durante la creazione dell'utente`,
  FAILED_TO_GET_SESSION: msg`Errore durante il recupero della sessione`,
  FAILED_TO_GET_USER_INFO: msg`Errore durante il recupero dell'utente`,
  FAILED_TO_UNLINK_LAST_ACCOUNT: msg`Impossibile scollegare l'account`,
  FAILED_TO_UPDATE_USER: msg`Errore durante la modifica dell'utente`,
  ID_TOKEN_NOT_SUPPORTED: msg`ID token non supportato`,
  INVALID_BACKUP_CODE: msg`Codice di backup non valido`,
  INVALID_CODE: msg`Autenticazione fallita`,
  INVALID_DISPLAY_USERNAME: msg`Username non valido`,
  INVALID_EMAIL: msg`Email non valida`,
  INVALID_EMAIL_OR_PASSWORD: msg`Email o password non validi`,
  INVALID_OAUTH_CONFIGURATION: msg`Metodo di autenticazione temporaneamente non disponibile`,
  INVALID_PASSWORD: msg`Password non valida`,
  INVALID_TOKEN: msg`Token non valido`,
  INVALID_USERNAME: msg`Username non valido`,
  INVALID_USERNAME_OR_PASSWORD: msg`Username o password non validi`,
  LINKED_ACCOUNT_ALREADY_EXISTS: msg`Account già collegato`,
  MISSING_RESPONSE: msg`Captcha non valido`,
  OAUTH_CODE_VERIFICATION_FAILED: msg`Autenticazione fallita`,
  OTP_HAS_EXPIRED: msg`OTP scaduto`,
  OTP_NOT_ENABLED: msg`OTP non abilitato`,
  PASSWORD_COMPROMISED: msg`Password troppo debole. Cambiare password`,
  PASSWORD_TOO_LONG: msg`Password troppo lunga`,
  PASSWORD_TOO_SHORT: msg`Password troppo corta`,
  PLEASE_RESTART_THE_PROCESS: msg`Ripetere autenticazione`,
  PROVIDER_NOT_FOUND: msg`Provider non trovato`,
  SESSION_EXPIRED: msg`Sessione scaduta`,
  SESSION_NOT_FRESH: msg`È necessario ripetere il login`,
  SOCIAL_ACCOUNT_ALREADY_LINKED: msg`Account già collegato`,
  STATE_MISMATCH: msg`Ripetere autenticazione`,
  STATE_NOT_FOUND: msg`Richiesta non valida`,
  TOKEN_EXPIRED: msg`Token scaduto`,
  TOTP_NOT_ENABLED: msg`TOTP non abilitato`,
  TWO_FACTOR_NOT_ENABLED: msg`2FA non abilitato`,
  USERNAME_IS_ALREADY_TAKEN: msg`Username non disponibile`,
  USERNAME_IS_ALREADY_TAKEN_PLEASE_TRY_ANOTHER: msg`Username non disponibile`,
  USERNAME_IS_IMMUTABLE: msg`Username non modificabile`,
  USERNAME_IS_INVALID: msg`Username non valido`,
  USERNAME_IS_TOO_LONG: msg`Username troppo lungo`,
  USERNAME_IS_TOO_SHORT: msg`Username troppo corto`,
  USERNAME_TOO_LONG: msg`Username troppo lungo`,
  USERNAME_TOO_SHORT: msg`Username troppo corto`,
  USER_ALREADY_EXISTS: msg`Utente già esistente`,
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: msg`Email già esistente`,
  USER_EMAIL_NOT_FOUND: msg`Email non trovata`,
  USER_NOT_FOUND: msg`Utente non trovato`,
  VALIDATION_ERROR: msg`Dati non validi`,
  VERIFICATION_FAILED: msg`Captcha non valido`,
};

export const commonErrors: (keyof typeof authErrors)[] = [
  "ACCESS_DENIED",
  "INVALID_EMAIL_OR_PASSWORD",
  "INVALID_PASSWORD",
  "INVALID_USERNAME_OR_PASSWORD",
  "PLEASE_RESTART_THE_PROCESS",
  "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL",
  "USER_NOT_FOUND",
];

export function getAuthError(err: unknown): MessageDescriptor {
  if (err instanceof APIError) {
    const code = err.body?.code;
    if (code && code in authErrors) {
      if (!commonErrors.includes(code)) {
        logger.warn(`Auth error ${code}`, err);
      }
      return authErrors[code as keyof typeof authErrors];
    }
    logger.error(`Missing auth code: ${code}`, err);
  } else {
    logger.error(`Auth error: ${(err as Error)?.message ?? err}`, err);
  }

  if (process.env.NODE_ENV === "development") {
    throw err;
  }
  return msg`Errore sconosciuto`;
}
