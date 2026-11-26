"use client";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@gorth-com/primitive/default/card";
import { BranchSelector } from "@/features/workspace/console";
import { useRestaurant } from "@/providers/restaurant";
import { useRestaurantQuery, type DomainPage } from "@/queries/workspace";
export function OperationsSummary({
  section,
}: {
  section: "staff" | "warehouse" | "supplier";
}) {
  const c = useRestaurant(),
    scope = {
      merchantId: c.merchantId,
      storeId: c.storeId,
      q: "",
      limit: 20,
      offset: 0,
    };
  const url =
    section === "staff"
      ? "/restaurant/workspace/schedule"
      : section === "supplier"
        ? "/commerce/merchant/" + c.merchantId + "/procurement/purchase"
        : "/commerce/merchant/" + c.merchantId + "/inventory";
  const q = useRestaurantQuery<DomainPage>(
    url,
    section === "staff" ? scope : { limit: 20, offset: 0, q: "" },
    {
      enabled: !!c.merchantId && (section !== "staff" || !!c.storeId),
      raw: true,
    },
  );
  return (
    <section className="space-y-6">
      <h1 className="text-3xl font-bold">
        Tổng quan{" "}
        {section === "staff"
          ? "ca làm"
          : section === "warehouse"
            ? "kho"
            : "cung ứng"}
      </h1>
      <BranchSelector />
      {q.error && <p role="alert">{q.error.message}</p>}
      <div className="grid gap-4 md:grid-cols-2">
        {q.data?.data.map((row, i) => (
          <Card key={String(row.id ?? i)}>
            <CardHeader>
              <CardTitle>
                {String(
                  row.name ??
                    row.title ??
                    row.sku ??
                    row.memberUserId ??
                    row.member_user_id ??
                    row.id,
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {row.startsAt
                ? new Date(String(row.startsAt)).toLocaleString("vi-VN")
                : row.starts_at
                  ? new Date(String(row.starts_at)).toLocaleString("vi-VN")
                  : String(row.status ?? "")}{" "}
              · {String(row.available ?? row.on_hand ?? "")}
            </CardContent>
          </Card>
        ))}
      </div>
      {q.data?.data.length === 0 && (
        <p className="text-muted-foreground">Chưa có dữ liệu.</p>
      )}
      <p className="text-xs text-muted-foreground">
        Hiển thị tối đa 20 bản ghi gần nhất. Các trang chi tiết có phân trang.
      </p>
    </section>
  );
}
