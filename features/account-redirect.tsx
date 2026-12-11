import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@gorth-com/primitive/custom/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@gorth-com/primitive/default/card";
import { authUrl } from "@/utils/environment";

export function AccountRedirect({ path }: { path: string }) {
  if (authUrl) redirect(new URL(path, authUrl).href);
  return (
    <Card>
      <CardHeader><CardTitle>Tài khoản Gorth</CardTitle><CardDescription>Chưa cấu hình địa chỉ Gorth SSO.</CardDescription></CardHeader>
      <CardContent><Button nativeButton={false} render={<Link href="/" />}>Về trang chủ</Button></CardContent>
    </Card>
  );
}
