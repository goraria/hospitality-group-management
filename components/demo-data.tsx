"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@gorth-com/primitive/default/card";
import { Button } from "@gorth-com/primitive/custom/button";
import { CodeBlock, CodeBlockContent } from "@gorth-com/primitive/default/code-block";
import { Spinner } from "@gorth-com/primitive/default/spinner";
import { stringifyJson } from "@gorth-com/structure/utils/formatter";
import { useReservationList } from "@/queries/reservation";
import { useAuth } from "@/hooks/use-auth";

export function DemoData() {
  const { authenticated, login } = useAuth();
  const list = useReservationList();
  return (
    <Card>
      <CardHeader>
        <CardTitle>Dữ liệu Hospitality</CardTitle>
        <CardDescription>Thử đọc các đặt phòng của tài khoản hiện tại từ database Hospitality.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-start gap-4">
        <Button disabled={list.isFetching} onClick={() => authenticated ? void list.refetch() : login("/demo")}>
          {list.isFetching && <Spinner data-icon="inline-start" />}
          {authenticated ? "Đọc đặt phòng" : "Đăng nhập để thử"}
        </Button>
        <div aria-live="polite">
          {list.isError && <p role="alert">Không thể đọc danh sách đặt phòng.</p>}
          {list.data && (
            <CodeBlock size="sm"><CodeBlockContent wrap>
              {stringifyJson(list.data)}
            </CodeBlockContent></CodeBlock>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
