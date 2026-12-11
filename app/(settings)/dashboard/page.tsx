import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Spinner } from "@gorth-com/primitive/default/spinner";
import { readIdentity } from "@/lib/auth/dal";

async function DashboardRedirect(): Promise<never> {
  const identity = await readIdentity();
  if (!identity) redirect("/auth/sign-in");
  redirect(identity.role === "master" ? "/admin" : "/" + identity.role);
}

export default function Page() {
  return (
    <Suspense fallback={
      <main className="grid min-h-svh place-items-center">
        <Spinner aria-label="Đang mở dashboard" />
      </main>
    }>
      <DashboardRedirect />
    </Suspense>
  );
}
