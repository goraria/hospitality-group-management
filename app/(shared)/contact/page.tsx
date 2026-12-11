import Link from "next/link";
import { Button } from "@gorth-com/primitive/custom/button";

import { PublicInformation } from "@/features/public";

export const metadata = { title: "Liên hệ" };

export default function Page() {
  return (
    <PublicInformation title="Liên hệ" description="Hỗ trợ về lưu trú và quyền truy cập.">
      <p className="text-muted-foreground">
        Về đặt phòng hoặc lưu trú, liên hệ trực tiếp với cơ sở ghi trên xác nhận đặt phòng.
        Về quyền truy cập Hospitality, liên hệ quản trị viên của tổ chức bạn.
      </p>
      <Button variant="outline" nativeButton={false} render={<Link href="/settings" />}>Cài đặt tài khoản</Button>
    </PublicInformation>
  );
}
