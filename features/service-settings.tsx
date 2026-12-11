import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@gorth-com/primitive/custom/button";
import { Alert, AlertDescription, AlertTitle } from "@gorth-com/primitive/default/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@gorth-com/primitive/default/card";
import { checkServiceHealth } from "@/services/platform-health";
import { readIdentity } from "@/lib/auth/dal";
import { settingsServices, type SettingsService } from "@/utils/constant";

const statusLabels = {
  ok: "Dịch vụ đang hoạt động.",
  unavailable: "Không nhận được phản hồi hợp lệ từ dịch vụ.",
  unconfigured: "Chưa cấu hình địa chỉ dịch vụ.",
};

export async function ServiceSettings({ service, searchParams }: {
  service: SettingsService;
  searchParams: Promise<{ check?: string | string[] }>;
}) {
  if (!(await readIdentity())) redirect("/auth/sign-in");
  const status = (await searchParams).check === "1" ? await checkServiceHealth(service) : null;
  const { title, description } = settingsServices[service];
  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle><h1>{title}</h1></CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-start gap-4">
        {status && (
          <Alert variant={status === "unavailable" ? "destructive" : "default"}>
            <AlertTitle>Kết nối</AlertTitle>
            <AlertDescription>{statusLabels[status]}</AlertDescription>
          </Alert>
        )}
        {status ? (
          <form method="get" action={"/settings/" + service}>
            <Button type="submit" name="check" value="1" variant="outline">Kiểm tra lại</Button>
          </form>
        ) : (
          <Button nativeButton={false} render={<Link prefetch={false} href="?check=1" />}>Kiểm tra kết nối</Button>
        )}
      </CardContent>
    </Card>
  );
}
