import Link from "next/link";
import { Button } from "@gorth-com/primitive/custom/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@gorth-com/primitive/default/card";
import { authUrl } from "@/utils/environment";

export const metadata = { title: "Quyền riêng tư" };

export default function Page() {
  const accountUrl = authUrl ? new URL("/settings", authUrl).href : null;
  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle><h1>Quyền riêng tư</h1></CardTitle>
        <CardDescription>Xem thông tin về cách Hospitality sử dụng dữ liệu và quản lý tài khoản Gorth.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-3">
        <Button variant="outline" nativeButton={false} render={<Link href="/privacy" />}>Thông tin quyền riêng tư</Button>
        {accountUrl && <Button variant="outline" nativeButton={false} render={<a href={accountUrl} />}>Cài đặt tài khoản Gorth</Button>}
      </CardContent>
    </Card>
  );
}
