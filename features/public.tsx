import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@gorth-com/primitive/custom/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@gorth-com/primitive/default/card";

const features = [
  { title: "Đặt phòng và lưu trú", description: "Theo dõi số phòng theo ngày, đặt chỗ và nhận hoặc trả phòng." },
  { title: "Vận hành theo cơ sở", description: "Theo dõi công việc buồng phòng và yêu cầu bảo trì." },
  { title: "Chi phí lưu trú", description: "Quản lý phát sinh trên folio và đối chiếu thanh toán." },
];

export function PublicInformation({ title, description, children }: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <article className="max-w-3xl">
      <Card>
        <CardHeader>
          <CardTitle><h1 className="text-2xl font-semibold">{title}</h1></CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-start gap-4">{children}</CardContent>
      </Card>
    </article>
  );
}

export function HomePage() {
  return (
    <>
      <section className="flex max-w-3xl flex-col items-start gap-5 py-10 sm:py-16">
        <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">Quản lý chuỗi khách sạn</h1>
        <p className="max-w-2xl text-lg text-muted-foreground">
          Theo dõi phòng, khách lưu trú và công việc hằng ngày của các cơ sở trong chuỗi.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button nativeButton={false} render={<Link href="/dashboard" />}>Mở dashboard</Button>
          <Button variant="outline" nativeButton={false} render={<Link href="/about" />}>Giới thiệu</Button>
        </div>
      </section>
      <div className="grid gap-4 md:grid-cols-3">
        {features.map((feature) => (
          <Card key={feature.title}>
            <CardHeader>
              <CardTitle>{feature.title}</CardTitle>
              <CardDescription>{feature.description}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>
    </>
  );
}
