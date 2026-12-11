import Link from "next/link";
import { Button } from "@gorth-com/primitive/custom/button";
import { Alert, AlertDescription, AlertTitle } from "@gorth-com/primitive/default/alert";

export default function Page() {
  return (
    <main className="grid place-items-center p-6">
      <div className="flex w-full max-w-md flex-col items-start gap-4">
        <Alert variant="destructive">
          <AlertTitle>Không thể hoàn tất đăng nhập</AlertTitle>
          <AlertDescription>Thử đăng nhập lại bằng tài khoản Gorth.</AlertDescription>
        </Alert>
        <Button nativeButton={false} render={<Link href="/auth/sign-in" />}>Thử lại</Button>
      </div>
    </main>
  );
}
