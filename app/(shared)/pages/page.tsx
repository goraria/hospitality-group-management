import Link from "next/link";
import { Item, ItemContent, ItemGroup, ItemTitle } from "@gorth-com/primitive/default/item";
import { publicPages } from "@/utils/constant";

export const metadata = { title: "Danh mục trang" };

export default function Page() {
  return (
    <>
      <h1 className="text-3xl font-semibold">Danh mục trang</h1>
      <ItemGroup className="max-w-2xl gap-3">
        {publicPages.map((page) => (
          <Item key={page.url} variant="outline" className="p-4" render={<Link href={page.url} />}>
            <ItemContent><ItemTitle>{page.title}</ItemTitle></ItemContent>
          </Item>
        ))}
      </ItemGroup>
    </>
  );
}
