import type { ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { appName, dashboardSidebar } from "@/utils/constant";
export function HospitalityAuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-6 md:p-10">
      <Link href="/" aria-label={appName}>
        <Image
          src={dashboardSidebar.brand.logo}
          alt={appName}
          width={36}
          height={36}
          className="size-9"
        />
      </Link>
      <div className="w-full max-w-lg flex flex-col gap-6">{children}</div>
    </div>
  );
}
