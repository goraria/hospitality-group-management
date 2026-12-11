import type { ReactNode } from "react";
import { ApplicationLayout } from "@gorth-com/primitive/layouts/application";
import { AuthProvider } from "@/providers/auth";
import "./globals.css";

export const metadata = {
  title: { default: "Gorth Hospitality", template: "%s | Gorth Hospitality" },
  description: "Quản lý chuỗi khách sạn và vận hành lưu trú.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <ApplicationLayout lang="vi"><AuthProvider>{children}</AuthProvider></ApplicationLayout>;
}
