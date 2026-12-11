import { redirect } from "next/navigation";
import { DashboardOverview } from "@/features/dashboard";
import { readIdentity } from "@/lib/auth/dal";

export const metadata = { title: "Dashboard" };

export default async function Page() {
  const identity = await readIdentity();
  if (!identity) redirect("/auth/sign-in");
  return <DashboardOverview section="vice" name={identity.user.name} role={identity.role} />;
}
