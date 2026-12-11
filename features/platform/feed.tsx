"use client";
import { useState, type ComponentProps } from "react";
import Link from "next/link";
import { DataTable } from "@gorth-com/primitive/custom/data-table";
import { Button } from "@gorth-com/primitive/custom/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@gorth-com/primitive/default/card";
import { Textarea } from "@gorth-com/primitive/default/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@gorth-com/primitive/default/select";
import {
  useRestaurantQuery,
  useRestaurantMutation,
  type DomainRow,
} from "@/queries/workspace";
import { useStoreListQuery } from "@/queries/restaurant";
import { useAuth } from "@/hooks/use-auth";
type Kind =
  "notification" | "payment" | "favorite" | "review" | "audit" | "discovery";
const urls: Record<Kind, string> = {
  notification: "/notification",
  payment: "/payment",
  favorite: "/resource/me/bookmark",
  review: "/resource/target/restaurant/review",
  audit: "/insight/me/event",
  discovery: "/discovery/search",
};
const titles: Record<Kind, string> = {
  notification: "Thông báo",
  payment: "Thanh toán",
  favorite: "Yêu thích",
  review: "Đánh giá",
  audit: "Nhật ký",
  discovery: "Tìm kiếm",
};
export function ServiceFeed({ kind }: { kind: Kind }) {
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 20 }),
    [search, setSearch] = useState(""),
    [selection, setSelection] = useState(""),
    [body, setBody] = useState(""),
    [confirm, setConfirm] = useState<string | null>(null);
  const auth = useAuth(),
    stores = useStoreListQuery(undefined),
    mutation = useRestaurantMutation();
  const target = selection || (stores.data?.[0]?.id ?? "");
  const params: Record<string, unknown> = {
    limit: pagination.pageSize,
    offset: pagination.pageIndex * pagination.pageSize,
  };
  if (kind === "discovery") {
    params.query = search;
    params.application = "restaurant";
  }
  if (kind === "review") {
    params.id = target;
    params.application = "restaurant";
  }
  const result = useRestaurantQuery<unknown>(urls[kind], params, {
    raw: true,
    enabled: kind !== "review" || !!target,
    public: kind === "review",
  });
  const raw = result.data as
    | { data?: DomainRow[]; pagination?: { total: number }; total?: number }
    | DomainRow[]
    | undefined;
  const rows = Array.isArray(raw) ? raw : (raw?.data ?? []);
  const columns: ComponentProps<typeof DataTable<DomainRow>>["columns"] = [
    {
      id: "title",
      header: titles[kind],
      cell: ({ row }) => {
        const resource = row.original.resource as DomainRow | undefined;
        return (
          <div className="grid gap-1">
            <span>
              {String(
                row.original.title ??
                  row.original.content ??
                  row.original.body ??
                  resource?.title ??
                  resource?.resourceId ??
                  row.original.referenceId ??
                  row.original.resourceId ??
                  row.original.action ??
                  row.original.id ??
                  "",
              )}
            </span>
            {resource?.resourceType === "product" && (
              <Link
                className="text-xs text-primary"
                href={
                  "/menu/item/" +
                  encodeURIComponent(String(resource.resourceId))
                }
              >
                Xem món
              </Link>
            )}
          </div>
        );
      },
    },
    {
      id: "status",
      header: "Trạng thái",
      cell: ({ row }) =>
        String(row.original.status ?? (row.original.readAt ? "Đã đọc" : "")),
    },
    {
      id: "date",
      header: "Thời gian",
      cell: ({ row }) =>
        row.original.createdAt
          ? new Date(String(row.original.createdAt)).toLocaleString("vi-VN")
          : "—",
    },
    ...(kind === "notification"
      ? [
          {
            id: "actions",
            header: "",
            cell: ({ row }: { row: { original: DomainRow } }) => (
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  onClick={() =>
                    void mutation.mutateAsync({
                      url: "/notification/read?id=" + row.original.id,
                      method: "PATCH",
                    })
                  }
                >
                  Đã đọc
                </Button>
                <Button
                  variant="outline"
                  onClick={() =>
                    void mutation.mutateAsync({
                      url: "/notification/archive?id=" + row.original.id,
                      method: "PATCH",
                    })
                  }
                >
                  Lưu trữ
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => setConfirm(String(row.original.id))}
                >
                  Xóa
                </Button>
              </div>
            ),
          },
        ]
      : []),
  ];
  async function review() {
    if (!auth.authenticated) {
      await auth.login("/review");
      return;
    }
    await mutation.mutateAsync({
      url: urls.review + "?id=" + encodeURIComponent(target),
      body: { content: body },
    });
    setBody("");
  }
  return (
    <section className="space-y-5">
      {kind === "review" && (
        <Card>
          <CardHeader>
            <CardTitle>Đánh giá nhà hàng</CardTitle>
            <CardDescription>
              Chia sẻ trải nghiệm của bạn tại chi nhánh.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Select
              value={target}
              onValueChange={(v) => {
                setSelection(v ?? "");
                setPagination((p) => ({ ...p, pageIndex: 0 }));
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Chọn chi nhánh" />
              </SelectTrigger>
              <SelectContent>
                {stores.data?.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Trải nghiệm của bạn…"
            />
            <Button
              disabled={
                auth.signingIn ||
                !target ||
                (auth.authenticated && !body.trim()) ||
                mutation.isPending
              }
              onClick={() => void review()}
            >
              {auth.authenticated ? "Gửi đánh giá" : "Đăng nhập để đánh giá"}
            </Button>
          </CardContent>
        </Card>
      )}
      {kind === "notification" && (
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href="/settings/notification" />}
        >
          Tùy chọn thông báo
        </Button>
      )}
      {result.error && (
        <p role="alert" className="text-destructive">
          {result.error.message}
        </p>
      )}
      <DataTable
        nav={{ name: titles[kind] }}
        columns={columns}
        data={rows}
        rowCount={
          Array.isArray(raw)
            ? raw.length
            : (raw?.pagination?.total ?? raw?.total ?? rows.length)
        }
        pagination={pagination}
        onPaginationChange={setPagination}
        loading={result.isFetching}
        enableRowSelection={false}
        search={
          kind === "discovery"
            ? {
                value: search,
                onValueChange: (v) => {
                  setSearch(v);
                  setPagination((p) => ({ ...p, pageIndex: 0 }));
                },
                placeholder: "Tìm kiếm…",
              }
            : undefined
        }
        onReload={() => void result.refetch()}
      />
      {confirm && (
        <Card>
          <CardHeader>
            <CardTitle>Xóa thông báo?</CardTitle>
          </CardHeader>
          <CardContent className="flex gap-3">
            <Button
              disabled={mutation.isPending}
              onClick={async () => {
                await mutation.mutateAsync({
                  url: "/notification?id=" + confirm,
                  method: "DELETE",
                });
                setConfirm(null);
              }}
            >
              Xác nhận xóa
            </Button>
            <Button variant="outline" onClick={() => setConfirm(null)}>
              Giữ lại
            </Button>
          </CardContent>
        </Card>
      )}
    </section>
  );
}
