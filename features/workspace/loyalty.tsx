"use client";
import { useRef, useState, type ComponentProps } from "react";
import { DataTable } from "@gorth-com/primitive/custom/data-table";
import { Button } from "@gorth-com/primitive/custom/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@gorth-com/primitive/default/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@gorth-com/primitive/default/select";
import { useRestaurant } from "@/providers/restaurant";
import { BranchSelector } from "@/features/workspace/console";
import { RecordForm } from "@/components/form/restaurant-record";
import {
  useRestaurantQuery,
  useRestaurantMutation,
  type DomainRow,
} from "@/queries/workspace";
import { formatDomainRow } from "@/utils/formatter";
import { useStoreListQuery } from "@/queries/restaurant";
import type { FieldDefinition } from "@/features/workspace/entity";
const fields: FieldDefinition[] = [
  {
    name: "name",
    label: "Tên chương trình",
    required: true,
    initial: "Khách hàng thân thiết",
  },
  {
    name: "spendMinorPerPoint",
    label: "Chi tiêu (minor) cho một điểm",
    kind: "number",
    required: true,
    initial: 10000,
  },
  {
    name: "rewardPoints",
    label: "Điểm đổi quà",
    kind: "number",
    required: true,
    initial: 100,
  },
  {
    name: "rewardLabel",
    label: "Phần quà",
    required: true,
    initial: "Đồ uống miễn phí",
  },
  { name: "active", label: "Cho phép đổi quà", kind: "boolean", initial: true },
];
export function LoyaltyView({ customer = false }: { customer?: boolean }) {
  const c = useRestaurant(),
    stores = useStoreListQuery(undefined),
    [selected, setSelected] = useState(""),
    [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 20 }),
    [search, setSearch] = useState(""),
    mutation = useRestaurantMutation(),
    key = useRef(crypto.randomUUID()),
    [confirm, setConfirm] = useState<DomainRow | null>(null);
  const customerMerchants = Array.from(
      new Map(
        (stores.data ?? [])
          .filter((s) => s.merchantId)
          .map((s) => [s.merchantId!, { id: s.merchantId!, name: s.name }]),
      ).values(),
    ),
    mid = customer
      ? selected || (customerMerchants[0]?.id ?? "")
      : c.merchantId;
  const policy = useRestaurantQuery<DomainRow | null>(
    "/commerce/merchant/" + mid + "/loyalty/policy",
    {},
    { enabled: !!mid },
  );
  const members = useRestaurantQuery<{ data: DomainRow[]; total: number }>(
    "/commerce/merchant/" + mid + "/loyalty/member",
    {
      limit: pagination.pageSize,
      offset: pagination.pageIndex * pagination.pageSize,
      q: search,
    },
    { enabled: !!mid && !customer, raw: true },
  );
  const rewards = useRestaurantQuery<{ data: DomainRow[] }>(
    "/commerce/merchant/" + mid + "/loyalty/reward",
    { limit: 20, offset: 0, q: "" },
    { enabled: !!mid && !customer, raw: true },
  );
  const me = useRestaurantQuery<{
    balance: number;
    earned: number;
    spent: number;
    rewards: DomainRow[];
  }>(
    "/commerce/merchant/" + mid + "/loyalty/me",
    {},
    { enabled: !!mid && customer },
  );
  const initial = policy.data ? formatDomainRow(policy.data) : {},
    error = policy.error ?? members.error ?? me.error;
  const columns: ComponentProps<typeof DataTable<DomainRow>>["columns"] = [
    { accessorKey: "name", header: "Khách hàng" },
    { accessorKey: "earned", header: "Đã tích" },
    { accessorKey: "spent", header: "Đã đổi" },
    { accessorKey: "balance", header: "Còn lại" },
  ];
  async function reward(status: string) {
    if (!confirm) return;
    await mutation.mutateAsync({
      url: "/commerce/merchant/" + mid + "/loyalty/reward/" + confirm.id,
      method: "PATCH",
      body: { version: confirm.version, status },
    });
    setConfirm(null);
  }
  return (
    <section className="space-y-6">
      <h1 className="text-3xl font-bold">Khách hàng thân thiết</h1>
      {customer ? (
        <Select value={mid} onValueChange={(v) => setSelected(v ?? "")}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Chọn nhà hàng" />
          </SelectTrigger>
          <SelectContent>
            {customerMerchants.map((m) => (
              <SelectItem key={m.id} value={m.id}>
                {m.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <BranchSelector />
      )}
      {error && (
        <p role="alert" className="text-destructive">
          {error.message}
        </p>
      )}
      {customer ? (
        <Card>
          <CardHeader>
            <CardTitle>
              {String(policy.data?.name ?? "Chưa có chương trình")}
            </CardTitle>
            <CardDescription>
              Điểm dựa trên đơn đã thanh toán, có trừ số tiền hoàn. Quà được
              nhận tại nhà hàng.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-3xl font-semibold">
              {me.data?.balance ?? 0} điểm
            </p>
            <p>
              {String(policy.data?.reward_label ?? "")} ·{" "}
              {String(policy.data?.reward_points ?? "—")} điểm
            </p>
            <Button
              disabled={
                !policy.data?.active ||
                (me.data?.balance ?? 0) < Number(policy.data?.reward_points) ||
                mutation.isPending
              }
              onClick={async () => {
                await mutation.mutateAsync({
                  url: "/commerce/merchant/" + mid + "/loyalty/redeem",
                  body: { idempotencyKey: key.current },
                });
                key.current = crypto.randomUUID();
              }}
            >
              Đổi phần quà
            </Button>
            {me.data?.rewards.map((r) => (
              <p key={String(r.id)}>
                {String(r.label)} · {String(r.status)}
              </p>
            ))}
          </CardContent>
        </Card>
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Chương trình tích điểm</CardTitle>
              <CardDescription>
                Tỷ lệ tích điểm được khóa sau khi phát sinh thanh toán để giữ
                nguyên lịch sử.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <RecordForm
                key={String(policy.data?.version ?? "new")}
                fields={fields}
                initial={initial}
                pending={mutation.isPending}
                onSubmit={async (values) => {
                  await mutation.mutateAsync({
                    url: "/commerce/merchant/" + mid + "/loyalty/policy",
                    method: "PUT",
                    body: {
                      ...values,
                      ...(policy.data ? { version: policy.data.version } : {}),
                    },
                  });
                }}
              />
            </CardContent>
          </Card>
          <DataTable
            nav={{ name: "Điểm theo khách hàng" }}
            columns={columns}
            data={members.data?.data ?? []}
            rowCount={members.data?.total ?? 0}
            pagination={pagination}
            onPaginationChange={setPagination}
            enableRowSelection={false}
            loading={members.isFetching}
            search={{
              value: search,
              onValueChange: (v) => {
                setSearch(v);
                setPagination((p) => ({ ...p, pageIndex: 0 }));
              },
              placeholder: "Tên khách hàng…",
            }}
            onReload={() => void members.refetch()}
          />
          <Card>
            <CardHeader>
              <CardTitle>Yêu cầu nhận quà</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {rewards.data?.data.map((r) => (
                <div
                  className="flex flex-wrap items-center justify-between gap-3 rounded-md border p-3"
                  key={String(r.id)}
                >
                  <span>
                    {String(r.name)} · {String(r.label)} · {String(r.status)}
                  </span>
                  {r.status === "pending" && (
                    <Button variant="outline" onClick={() => setConfirm(r)}>
                      Xử lý
                    </Button>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
          {confirm && (
            <Card>
              <CardHeader>
                <CardTitle>Xử lý phần quà {String(confirm.label)}</CardTitle>
              </CardHeader>
              <CardContent className="flex gap-2">
                <Button
                  disabled={mutation.isPending}
                  onClick={() => void reward("fulfilled")}
                >
                  Đã trao quà
                </Button>
                <Button
                  variant="outline"
                  disabled={mutation.isPending}
                  onClick={() => void reward("cancelled")}
                >
                  Hủy / trả lại điểm
                </Button>
                <Button variant="ghost" onClick={() => setConfirm(null)}>
                  Quay lại
                </Button>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </section>
  );
}
