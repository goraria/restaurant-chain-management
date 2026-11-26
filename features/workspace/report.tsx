"use client";
import { useState, type ComponentProps } from "react";
import { DataTable } from "@gorth-com/primitive/custom/data-table";
import { Button } from "@gorth-com/primitive/custom/button";
import { BranchSelector } from "@/features/workspace/console";
import { useRestaurant } from "@/providers/restaurant";
import { useRestaurantQuery, type DomainRow } from "@/queries/workspace";
import { formatMinorPrice } from "@/utils/restaurant";
export function StaffReport() {
  const c = useRestaurant(),
    [search, setSearch] = useState(""),
    [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 20 });
  const q = useRestaurantQuery<{ data: DomainRow[]; total: number }>(
    "/restaurant/report/staff",
    {
      merchantId: c.merchantId,
      storeId: c.storeId,
      q: search,
      limit: pagination.pageSize,
      offset: pagination.pageIndex * pagination.pageSize,
    },
    { enabled: !!c.merchantId && !!c.storeId, raw: true },
  );
  const columns: ComponentProps<typeof DataTable<DomainRow>>["columns"] = [
    { accessorKey: "name", header: "Nhân viên" },
    { accessorKey: "role", header: "Vai trò" },
    { accessorKey: "shifts", header: "Ca trong 30 ngày" },
    { accessorKey: "minutes", header: "Phút làm trong 30 ngày" },
    { accessorKey: "completed", header: "Công việc hoàn thành" },
  ];
  return (
    <section className="space-y-6">
      <BranchSelector />
      {q.error && <p role="alert">{q.error.message}</p>}
      <DataTable
        nav={{
          name: "Hiệu suất nhân viên",
          description: "Dữ liệu từ lịch làm, chấm công và công việc thực tế.",
        }}
        columns={columns}
        data={q.data?.data ?? []}
        rowCount={q.data?.total ?? 0}
        pagination={pagination}
        onPaginationChange={setPagination}
        enableRowSelection={false}
        loading={q.isFetching}
        search={{
          value: search,
          placeholder: "Tìm nhân viên…",
          onValueChange: (v) => {
            setSearch(v);
            setPagination((p) => ({ ...p, pageIndex: 0 }));
          },
        }}
        onReload={() => void q.refetch()}
      />
    </section>
  );
}
export function RecipeCost({ id }: { id: string }) {
  const [enabled, setEnabled] = useState(false),
    q = useRestaurantQuery<{
      currency: string | null;
      totalMinor: number | null;
      perServingMinor: number | null;
      ingredients: Array<{
        ingredientVariantId: string;
        unit: string;
        costMinor: number | null;
        reason?: string;
      }>;
    }>("/restaurant/report/recipe/" + id, {}, { enabled });
  return (
    <section className="space-y-3">
      <Button variant="outline" onClick={() => setEnabled(true)}>
        Tính giá vốn theo lần nhập gần nhất
      </Button>
      {q.error && <p role="alert">{q.error.message}</p>}
      {q.data && (
        <div className="space-y-2 rounded-lg border p-4">
          <p>
            Tổng:{" "}
            {q.data.totalMinor === null
              ? "Chưa đủ giá nhập / đơn vị tương ứng"
              : formatMinorPrice(q.data.totalMinor, q.data.currency ?? "VND")}
          </p>
          <p>
            Mỗi khẩu phần:{" "}
            {q.data.perServingMinor === null
              ? "—"
              : formatMinorPrice(
                  q.data.perServingMinor,
                  q.data.currency ?? "VND",
                )}
          </p>
          {q.data.ingredients.map((i) => (
            <p
              className="text-sm text-muted-foreground"
              key={i.ingredientVariantId}
            >
              {i.ingredientVariantId} · {i.unit} ·{" "}
              {i.reason ??
                (i.costMinor === null
                  ? "—"
                  : formatMinorPrice(i.costMinor, q.data!.currency ?? "VND"))}
            </p>
          ))}
        </div>
      )}
    </section>
  );
}
