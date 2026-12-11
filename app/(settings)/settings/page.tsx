import Link from "next/link";
import { Button } from "@gorth-com/primitive/custom/button";
import { Item, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@gorth-com/primitive/default/item";
import { settingsServices } from "@/utils/constant";

export const metadata = { title: "Cài đặt" };

export default function Page() {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Cài đặt</h1>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" nativeButton={false} render={<Link href="/settings/information" />}>Thông tin tài khoản</Button>
          <Button variant="outline" nativeButton={false} render={<Link href="/settings/privacy" />}>Quyền riêng tư</Button>
        </div>
      </div>
      <ItemGroup className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Object.entries(settingsServices).map(([key, service]) => (
          <Item key={key} variant="outline" className="p-4" render={<Link href={"/settings/" + key} />}>
            <ItemMedia variant="icon"><service.icon aria-hidden /></ItemMedia>
            <ItemContent>
              <ItemTitle>{service.title}</ItemTitle>
              <ItemDescription>{service.description}</ItemDescription>
            </ItemContent>
          </Item>
        ))}
      </ItemGroup>
    </>
  );
}
