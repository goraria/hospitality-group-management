import { PublicInformation } from "@/features/public";

export const metadata = { title: "Giới thiệu" };

export default function Page() {
  return (
    <PublicInformation title="Giới thiệu Gorth Hospitality" description="Đặt phòng, lưu trú và vận hành cơ sở.">
      <p className="text-muted-foreground">
        Gorth Hospitality là ứng dụng quản lý chuỗi khách sạn. Mỗi cơ sở có tồn phòng,
        lịch đặt chỗ và công việc vận hành riêng. Nhân viên đăng nhập bằng tài khoản Gorth
        và truy cập cơ sở theo quyền được giao.
      </p>
    </PublicInformation>
  );
}
