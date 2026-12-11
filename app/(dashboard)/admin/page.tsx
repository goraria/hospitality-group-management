import { redirect } from "next/navigation";
import { Card, CardDescription, CardHeader, CardTitle } from "@gorth-com/primitive/default/card";
import { DashboardOverview } from "@/features/dashboard";
import { rawCountEnabledExternalOriginsManagement } from "@/models/external-origin";
import { rawCountEnabledPlatformServicesManagement } from "@/models/platform-service";
import { readIdentity } from "@/lib/auth/dal";
import { isProduction } from "@/utils/environment";

export const metadata = { title: "Dashboard" };

export default async function Page() {
  const identity = await readIdentity();
  if (!identity) redirect("/auth/sign-in");
  if (identity.role !== "admin" && identity.role !== "master") redirect("/dashboard");

  const environment = isProduction ? "production" : "local";
  const [origins, services] = await Promise.all([
    rawCountEnabledExternalOriginsManagement(),
    rawCountEnabledPlatformServicesManagement(environment),
  ]);
  return (
    <DashboardOverview section="admin" name={identity.user.name} role={identity.role}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl tabular-nums">{services}</CardTitle>
            <CardDescription>Dịch vụ bật trong cấu hình {environment}</CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl tabular-nums">{origins}</CardTitle>
            <CardDescription>Origin HTTPS được phép</CardDescription>
          </CardHeader>
        </Card>
      </div>
    </DashboardOverview>
  );
}
