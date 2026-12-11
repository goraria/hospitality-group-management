import Link from "next/link";
import { Button } from "@gorth-com/primitive/custom/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@gorth-com/primitive/default/card";

export const metadata = { title: "Trạng thái giao dịch" };

export default function Page() {
  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle><h1>Trạng thái giao dịch</h1></CardTitle>
        <CardDescription>Kiểm tra xác nhận từ cơ sở lưu trú để biết trạng thái đặt phòng hoặc thanh toán.</CardDescription>
      </CardHeader>
      <CardContent>
        <Button variant="outline" nativeButton={false} render={<Link href="/" />}>Về trang chủ</Button>
      </CardContent>
    </Card>
  );
}
