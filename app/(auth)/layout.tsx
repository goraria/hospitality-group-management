import type { ReactNode } from "react";
import { HospitalityAuthLayout } from "@/layouts/auth";
export default function Layout({ children }: { children: ReactNode }) {
  return <HospitalityAuthLayout>{children}</HospitalityAuthLayout>;
}
