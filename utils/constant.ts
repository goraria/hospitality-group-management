import {
  BadgeCheck, Bell, Bolt, ChartBar, CreditCard, Database, FileText, Home, Images,
  FlaskConical, Info, LayoutDashboard, LogIn, Mail, UserPlus, Receipt, Search, Shield, Store, UserRound,
} from "@gorth-com/primitive/cores/lucide";

export const appName = "Gorth Hospitality";

export const publicPages = [
  { title: "Giới thiệu", url: "/about", icon: Info },
  { title: "Liên hệ", url: "/contact", icon: Mail },
  { title: "Điều khoản", url: "/term", icon: FileText },
  { title: "Quyền riêng tư", url: "/privacy", icon: Shield },
];

const home = { title: "Trang chủ", url: "/", icon: Home };
const dashboard = { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard };
const settings = { title: "Settings", url: "/settings", icon: Bolt };

const demo = { title: "Demo", url: "/demo", icon: FlaskConical };
export const secondary = [home, dashboard, settings, demo];
export const publicNavigation = [...publicPages.slice(0, 2), demo];

export const footerNavigation = [
  { title: "Thông tin", url: "#", icon: Info, items: [...publicNavigation] },
  { title: "Pháp lý", url: "#", icon: Shield, items: publicPages.slice(2) },
];

export const authNavigation = [
  { title: "Sign in", url: "/auth/sign-in", icon: LogIn },
  { title: "Sign up", url: "/auth/sign-up", icon: UserPlus },
];

export function accountNavigation(accountUrl: string | null) {
  return [
    { title: "Account", url: accountUrl ?? "/settings/information", icon: BadgeCheck },
    dashboard,
    settings,
  ];
}

export const settingsServices = {
  notification: { title: "Notification", icon: Bell, description: "Thông báo và chuyển phát." },
  resource: { title: "Resource", icon: Database, description: "Tương tác với nội dung và tài nguyên." },
  discovery: { title: "Discovery", icon: Search, description: "Tìm kiếm nội dung và cơ sở lưu trú." },
  payment: { title: "Payment", icon: CreditCard, description: "Giao dịch thanh toán và hoàn tiền." },
  billing: { title: "Billing", icon: Receipt, description: "Gói đăng ký và quyền sử dụng." },
  media: { title: "Media", icon: Images, description: "Tệp và hình ảnh của cơ sở lưu trú." },
  insight: { title: "Insight", icon: ChartBar, description: "Số liệu và báo cáo vận hành." },
  commerce: { title: "Commerce", icon: Store, description: "Đơn hàng và dịch vụ bổ sung." },
};

export type SettingsService = keyof typeof settingsServices;
export type DashboardSection = "admin" | "user" | "vice" | "settings";

export const settingsNavigation = [
  { title: "Tổng quan", url: "/settings", icon: Bolt },
  { title: "Thông tin tài khoản", url: "/settings/information", icon: UserRound },
  { title: "Quyền riêng tư", url: "/settings/privacy", icon: Shield },
  ...Object.entries(settingsServices).map(([key, service]) => ({
    title: service.title, icon: service.icon, url: "/settings/" + key,
  })),
];

export const dashboardSidebar = {
  brand: { name: appName, logo: "/logo/hospitality.svg" },
  navSecondary: secondary,
  navSignal: [],
  projects: [],
};
