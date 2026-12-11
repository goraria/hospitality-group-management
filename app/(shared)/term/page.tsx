import { PublicInformation } from "@/features/public";

export const metadata = { title: "Điều khoản" };

export default function Page() {
  return (
    <PublicInformation title="Điều khoản sử dụng" description="Quy định truy cập hệ thống và đặt phòng.">
      <h2 className="text-lg font-medium">Truy cập hệ thống</h2>
      <p className="text-muted-foreground">
        Dùng tài khoản được cấp và chỉ xử lý dữ liệu của cơ sở trong phạm vi công việc được giao.
      </p>
      <h2 className="text-lg font-medium">Đặt phòng</h2>
      <p className="text-muted-foreground">
        Thời gian nhận trả phòng, chi phí và điều kiện hủy được nêu trong xác nhận của cơ sở lưu trú.
      </p>
    </PublicInformation>
  );
}
