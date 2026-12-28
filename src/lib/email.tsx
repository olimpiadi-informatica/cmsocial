import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

// @ts-expect-error
import { renderToStaticMarkup } from "next/dist/compiled/react-dom/server";
import { after } from "next/server";
import type { ReactNode } from "react";

import type { User } from "better-auth";
import { and, eq } from "drizzle-orm";
import { createTransport, type NodemailerError, type SendMailOptions } from "nodemailer";
import type StreamTransport from "nodemailer/lib/stream-transport";

import { cmsDb } from "./db";
import { socialUsers, verifications } from "./db/schema";
import { ChangeEmailConfirmation } from "./emails/change-email-confirmation";
import { ChangeEmailVerification } from "./emails/change-email-verification";
import { DeleteAccount } from "./emails/delete-account";
import { ResetPassword } from "./emails/reset-password";
import { SignupEmail } from "./emails/signup-email";
import { Template } from "./emails/template";
import { outLogger } from "./logger";
import { cleanupDeletedUser } from "./user-deletion";

const transporter =
  process.env.NODE_ENV === "production"
    ? createTransport({
        host: process.env.MAIL_SERVER,
        port: Number(process.env.MAIL_SERVER_PORT),
        auth: {
          user: process.env.MAIL_USERNAME,
          pass: process.env.MAIL_PASSWORD,
        },
      })
    : createTransport({
        streamTransport: true,
      });

async function sendEmail(address: string, subject: string, body: ReactNode) {
  const html: string = renderToStaticMarkup(<Template title={subject}>{body}</Template>);

  const message: SendMailOptions = {
    from: {
      name: process.env.MAIL_FROM_NAME!,
      address: process.env.MAIL_FROM_ADDRESS!,
    },
    to: address,
    subject: subject,
    html,
  };
  const email = await transporter.sendMail(message);
  if (process.env.NODE_ENV !== "production") {
    const message = (email as StreamTransport.SentMessageInfo).message;

    const dir = path.join("emails", address);
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, `${Date.now()}.eml`), message);
  }
  return email;
}

export function sendEmailInBackground(address: string, subject: string, body: ReactNode) {
  after(async () => {
    try {
      await sendEmail(address, subject, body);
    } catch (err) {
      outLogger.error("Failed to send email", { address, subject, error: err });
    }
  });
}

type Data = {
  user: User;
  token: string;
  url: string;
};

export function sendResetPassword(data: Data) {
  sendEmailInBackground(
    data.user.email,
    "Reimposta password - training.olinfo.it",
    <ResetPassword origin={origin(data)} user={data.user} token={data.token} />,
  );
  return Promise.resolve();
}

export function sendVerificationEmail(data: Data) {
  if (data.user.emailVerified) {
    sendEmailInBackground(
      data.user.email,
      "Verifica nuova email - training.olinfo.it",
      <ChangeEmailVerification origin={origin(data)} token={data.token} />,
    );
  } else {
    sendEmailInBackground(
      data.user.email,
      "Verifica email - training.olinfo.it",
      <SignupEmail origin={origin(data)} token={data.token} />,
    );
  }
  return Promise.resolve();
}

export function sendChangeEmailConfirmation(data: Data & { newEmail: string }) {
  sendEmailInBackground(
    data.user.email,
    "Conferma cambio email - training.olinfo.it",
    <ChangeEmailConfirmation origin={origin(data)} token={data.token} newEmail={data.newEmail} />,
  );
  return Promise.resolve();
}

export async function sendDeleteAccountVerification(data: Data) {
  const address = data.user.email;
  const subject = "Cancella account - training.olinfo.it";
  const body = <DeleteAccount origin={origin(data)} user={data.user} token={data.token} />;

  try {
    await sendEmail(address, subject, body);
  } catch (err) {
    if ((err as NodemailerError | undefined)?.permanent) {
      await deleteUserAfterRejectedEmail(data);
      return;
    }
    outLogger.error("Failed to send delete account email", { address, error: err });
    throw err;
  }
}

async function deleteUserAfterRejectedEmail(data: Data) {
  outLogger.warn("Delete account email permanently rejected", {
    userId: data.user.id,
    address: data.user.email,
  });

  try {
    const user = await cmsDb.transaction(async (tx) => {
      const [target] = await tx
        .select({ cmsId: socialUsers.cmsId, username: socialUsers.username })
        .from(socialUsers)
        .where(eq(socialUsers.id, data.user.id))
        .limit(1);
      if (!target) return;

      await tx
        .delete(verifications)
        .where(
          and(
            eq(verifications.identifier, `delete-account-${data.token}`),
            eq(verifications.value, data.user.id),
          ),
        );
      await tx.delete(socialUsers).where(eq(socialUsers.id, data.user.id));
      return target;
    });

    if (!user) {
      outLogger.warn("User to delete not found", { userId: data.user.id });
      return;
    }
    await cleanupDeletedUser(user);
  } catch (err) {
    outLogger.error("Failed to delete user after rejected email", {
      userId: data.user.id,
      error: err,
    });
    throw err;
  }
}

function origin(data: Data) {
  return new URL(data.url).origin;
}
