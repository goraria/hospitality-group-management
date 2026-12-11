"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard } from "@gorth-com/primitive/cores/lucide";
import { AppSidebar } from "@gorth-com/primitive/dashboard/app-sidebar";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@gorth-com/primitive/custom/sidebar";
import { Header } from "@gorth-com/primitive/layouts/header";
import { Footer } from "@gorth-com/primitive/layouts/footer";
import type { UserProps } from "@gorth-com/primitive/utils/interface";
import { useAuth } from "@/hooks/use-auth";
import { accountNavigation, appName, dashboardSidebar, footerNavigation, publicNavigation, authNavigation, settingsNavigation, type DashboardSection } from "@/utils/constant";

export function HospitalityShell({ children, user, accountUrl, section, defaultOpen }: {
  children: ReactNode;
  user: UserProps | null;
  accountUrl: string | null;
  section?: DashboardSection;
  defaultOpen: boolean;
}) {
  const pathname = usePathname();
  const session = useAuth();
  const account = user ?? (session.account ? {
    name: session.account.name ?? session.account.email,
    email: session.account.email,
    avatar: session.account.image,
  } : { name: "Khách" });
  const auth = { ...session, authenticated: Boolean(user) || session.authenticated };
  const navDropdown = accountNavigation(accountUrl);
  const nav = { main: navDropdown, secondary: authNavigation, navigation: section ? undefined : publicNavigation };
  const navMain = section === "settings" ? settingsNavigation
    : section ? [{ title: "Dashboard", url: "/" + section, icon: LayoutDashboard }] : [];
  const brand = (
    <Link href="/" className="flex items-center gap-2 font-semibold">
      <Image src={dashboardSidebar.brand.logo} alt="" width={32} height={32} />
      <span className="hidden sm:inline">{appName}</span>
      <span className="sr-only sm:hidden">{appName}</span>
    </Link>
  );
  const copyright = (
    <span className="text-sm">© {new Date().getFullYear()} Gorth, Inc. All rights reserved.</span>
  );
  const main = <main className="container mx-auto flex w-full min-w-0 flex-1 flex-col gap-6 p-6">{children}</main>;

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      {section ? (
        <>
          <AppSidebar auth={auth} data={{
            ...dashboardSidebar, user: account, navDropdown, navSignal: authNavigation,
            navMain: navMain.map((item) => ({ ...item, isActive: item.url === pathname })),
          }} />
          <SidebarInset className="min-w-0">
            <Header mode="dashboard" auth={auth} user={account} nav={nav}
              left={<SidebarTrigger aria-label="Bật hoặc tắt thanh bên" />} />
            {main}
            <Footer mode="dashboard" nav={{ main: [], secondary: [] }} bottom={copyright} />
          </SidebarInset>
        </>
      ) : (
        <div className="flex min-h-svh w-full flex-col bg-background text-foreground">
          <Header mode="navbar" auth={auth} user={account} nav={nav} bottom={brand} />
          {main}
          <Footer
            nav={{ main: footerNavigation, secondary: [] }}
            top={
              <Link href="/" className="flex items-center gap-3">
                <Image src={dashboardSidebar.brand.logo} alt="" width={96} height={96} className="size-24 shrink-0 object-contain" />
                <span className="text-2xl font-bold tracking-tight">{appName}</span>
              </Link>
            }
            bottom={copyright}
          />
        </div>
      )}
    </SidebarProvider>
  );
}
