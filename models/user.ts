import "server-only";
import { eq } from "drizzle-orm";
import { getDatabase } from "@/database";
import { userTable } from "@/database/auth";
import type { OAuthUserInfo } from "@gorth-com/structure/modules/auth/server";

export async function rawGetUserById(id: string) {
  const [user] = await getDatabase()
    .select({ id: userTable.id, name: userTable.name, email: userTable.email,
      image: userTable.image, username: userTable.username, syncedAt: userTable.syncedAt,
      externalUserId: userTable.externalUserId, ssoStatus: userTable.ssoStatus,
      role: userTable.role, status: userTable.status, deletedAt: userTable.deletedAt,
      bannedAt: userTable.bannedAt, banExpires: userTable.banExpires })
    .from(userTable)
    .where(eq(userTable.id, id))
    .limit(1);
  return user;
}

export async function rawSyncUserProfile(id: string, profile: OAuthUserInfo) {
  const [user] = await getDatabase().update(userTable).set({
    ...(profile.name ? { name: profile.name } : {}),
    ...(profile.email ? { email: profile.email } : {}),
    username: profile.preferred_username ?? null,
    image: profile.picture ?? null,
    ssoStatus: profile.status ?? "active",
    syncedAt: new Date(),
    updatedAt: new Date(),
  }).where(eq(userTable.id, id)).returning({
    name: userTable.name, email: userTable.email, avatar: userTable.image, role: userTable.role,
  });
  return user;
}

export async function rawMarkUserSynced(id: string) {
  await getDatabase().update(userTable).set({ syncedAt: new Date() }).where(eq(userTable.id, id));
}
