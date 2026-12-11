import type { ReactNode } from "react";
import { SectionLayout } from "@/layouts/section";

export default function Layout({ children }: { children: ReactNode }) {
  return <SectionLayout section="settings">{children}</SectionLayout>;
}
