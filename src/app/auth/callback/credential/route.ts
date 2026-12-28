import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";

import { msg } from "@lingui/core/macro";

import { auth } from "~/lib/auth";
import { getAuthError } from "~/lib/auth/errors";

export async function GET(request: NextRequest): Promise<Response> {
  const token = request.nextUrl.searchParams.get("token");
  if (!token) {
    const messageId = msg`Token non valido`.id;
    redirect(`/?error=${encodeURIComponent(messageId)}`);
  }

  const flow = request.nextUrl.searchParams.get("flow");

  try {
    await auth.api.verifyEmail({
      headers: request.headers,
      query: { token },
    });
  } catch (err) {
    const messageId = getAuthError(err).id;
    redirect(`/?error=${encodeURIComponent(messageId)}`);
  }

  if (flow === "change-email-confirmation") {
    const messageId = msg`Ti abbiamo inviato un'email di verifica al nuovo indirizzo.`.id;
    redirect(`/?notify=${encodeURIComponent(messageId)}`);
  }

  if (flow === "change-email-verification") {
    const messageId = msg`Email modificata con successo!`.id;
    redirect(`/?notify=${encodeURIComponent(messageId)}`);
  }

  const messageId = msg`Email verificata con successo!`.id;
  redirect(`/signup?notify=${encodeURIComponent(messageId)}`);
}
