import Link from "next/link";
import { Badge } from "@gorth-com/primitive/custom/badge";
import { Button } from "@gorth-com/primitive/custom/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@gorth-com/primitive/default/card";
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@gorth-com/primitive/default/item";

const entry = {
  admin: {
    description: "Xem cấu hình và kiểm tra kết nối dịch vụ của Hospitality.",
    links: [
      { href: "/settings", title: "Dịch vụ", description: "Mở trang cài đặt và kiểm tra kết nối từng dịch vụ." },
      { href: "/settings/information", title: "Quyền tài khoản", description: "Xem vai trò Hospitality gắn với tài khoản hiện tại." },
    ],
  },
  vice: {
    description: "Truy cập báo cáo vận hành và kiểm tra thông báo.",
    links: [
      { href: "/settings/insight", title: "Insight", description: "Kiểm tra kết nối dịch vụ báo cáo." },
      { href: "/settings/notification", title: "Thông báo", description: "Kiểm tra kết nối dịch vụ thông báo." },
    ],
  },
  user: {
    description: "Xem tài khoản và các tùy chọn cá nhân.",
    links: [
      { href: "/settings/information", title: "Thông tin tài khoản", description: "Xem thông tin hồ sơ và vai trò hiện tại." },
      { href: "/settings/privacy", title: "Quyền riêng tư", description: "Xem thông tin dữ liệu và mở cài đặt tài khoản Gorth." },
    ],
  },
};

export function DashboardOverview({ section, name, role, children }: {
  section: keyof typeof entry;
  name: string;
  role: string;
  children?: React.ReactNode;
}) {
  const { description, links } = entry[section];
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <Button variant="outline" nativeButton={false} render={<Link href="/settings" />}>Cài đặt</Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>{name ? "Xin chào, " + name : "Không gian làm việc"}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent><Badge variant="secondary">{role}</Badge></CardContent>
      </Card>
      {children}
      <ItemGroup className="grid gap-4 sm:grid-cols-2">
        {links.map((link) => (
          <Item key={link.href} variant="outline" className="p-4" render={<Link href={link.href} />}>
            <ItemContent>
              <ItemTitle>{link.title}</ItemTitle>
              <ItemDescription>{link.description}</ItemDescription>
            </ItemContent>
          </Item>
        ))}
      </ItemGroup>
    </>
  );
}
