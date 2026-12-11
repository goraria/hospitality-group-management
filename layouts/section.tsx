import "server-only";

import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { HospitalityShell } from "@/layouts/shell";
import { readIdentity } from "@/lib/auth/dal";
import { isAbsoluteHttpUrl, normalizeOrigin } from "@gorth-com/structure/utils/formatter";
import { authUrl } from "@/utils/environment";
import type { DashboardSection } from "@/utils/constant";

export async function SectionLayout({ children, section }: { children: ReactNode; section?: DashboardSection }) {
  const [identity, cookieStore] = await Promise.all([readIdentity(), cookies()]);
  const accountOrigin = isAbsoluteHttpUrl(authUrl) ? normalizeOrigin(authUrl) : null;
  if (section && !identity) redirect("/auth/sign-in");
  if (section && section !== "settings" && identity &&
    identity.role !== "master" && identity.role !== section) redirect("/dashboard");

  return (
    <HospitalityShell
      user={identity?.user ?? null}
      accountUrl={accountOrigin ? new URL("/settings", accountOrigin).href : null}
      section={section}
      defaultOpen={cookieStore.get("sidebar_state")?.value !== "false"}
    >
      {children}
    </HospitalityShell>
  );
}
