import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { rawReadAppIdentity } from "@/models/session";

export async function readRequestIdentity(incoming: Headers) {
  const identity = await rawReadAppIdentity(incoming);
  if (!identity) return null;
  const { user } = identity;
  return {
    id: user.id,
    sessionId: identity.id,
    subject: identity.subject,
    role: user.role,
    user: { name: user.name, email: user.email, avatar: user.image },
  };
}

export const readIdentity = cache(async () => readRequestIdentity(await headers()));
