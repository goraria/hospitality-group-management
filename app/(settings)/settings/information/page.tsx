import { redirect } from "next/navigation";
import { Button } from "@gorth-com/primitive/custom/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@gorth-com/primitive/default/card";
import { readIdentity } from "@/lib/auth/dal";
import { authUrl } from "@/utils/environment";

export const metadata = { title: "Thông tin tài khoản" };

export default async function Page() {
  const identity = await readIdentity();
  if (!identity) redirect("/auth/sign-in");
  const accountUrl = authUrl ? new URL("/settings", authUrl).href : null;
  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle><h1>Thông tin tài khoản</h1></CardTitle>
        <CardDescription>Thông tin đăng nhập được quản lý qua Gorth SSO.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-start gap-4">
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
          <dt>Tên</dt><dd>{identity.user.name}</dd>
          <dt>Email</dt><dd>{identity.user.email}</dd>
          <dt>Vai trò Hospitality</dt><dd>{identity.role}</dd>
        </dl>
        {accountUrl && <Button variant="outline" nativeButton={false} render={<a href={accountUrl} />}>Quản lý tài khoản Gorth</Button>}
      </CardContent>
    </Card>
  );
}
