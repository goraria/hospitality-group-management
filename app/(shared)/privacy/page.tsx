import Link from "next/link";

import { PublicInformation } from "@/features/public";

export const metadata = { title: "Quyền riêng tư" };

export default function Page() {
  return (
    <PublicInformation title="Quyền riêng tư" description="Thông tin về dữ liệu tài khoản và lưu trú.">
      <p className="text-muted-foreground">
        Hospitality sử dụng dữ liệu tài khoản Gorth để xác thực và phân quyền.
        Thông tin khách và đặt phòng phục vụ việc quản lý lưu trú tại cơ sở tương ứng.
      </p>
      <p className="text-muted-foreground">
        Xem mục <Link href="/contact" className="underline">Liên hệ</Link> để tìm nơi hỗ trợ về dữ liệu tài khoản hoặc lưu trú.
      </p>
    </PublicInformation>
  );
}
