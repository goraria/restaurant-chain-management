"use client";
import { useState, useMemo, useRef, type ComponentProps } from "react";
import { useRouter, usePathname } from "next/navigation";
import { DataTable } from "@gorth-com/primitive/custom/data-table";
import { Button } from "@gorth-com/primitive/custom/button";
import { Input } from "@gorth-com/primitive/default/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@gorth-com/primitive/default/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@gorth-com/primitive/default/dialog";
import { Badge } from "@gorth-com/primitive/default/badge";
import { Eye, SquarePen } from "@gorth-com/primitive/cores/lucide";
import { useRestaurant } from "@/providers/restaurant";
import { OrganizationContextSelector } from "@/components/organization/context-selector";
import {
  useRestaurantQuery,
  useRestaurantMutation,
  type DomainRow,
} from "@/queries/workspace";
import { entities, entityListUrl } from "@/features/workspace/entity";
import { RecordForm } from "@/components/form/restaurant-record";
import { formatDomainRow } from "@/utils/formatter";
import { listPath } from "@/utils/form-values";
import { OrderOperations } from "@/features/workspace/order-operations";
import { ProductImageEditor } from "@/features/workspace/image-editor";
import { RecipeCost } from "@/features/workspace/report";

import { MenuDesignPreview } from "@/features/workspace/menu-design-preview";
import { menuDesignFields } from "@/utils/renderer";

export function BranchSelector() {
  return <OrganizationContextSelector />;
}
function pageData(value: unknown) {
  if (Array.isArray(value))
    return { data: value as DomainRow[], total: value.length };
  const p = value as
    | { data?: DomainRow[]; total?: number; pagination?: { total: number } }
    | undefined;
  const data = Array.isArray(p?.data) ? p.data : [];
  return {
    data,
    total:
      p?.total ?? p?.pagination?.total ?? Number(data[0]?.total ?? data.length),
  };
}
export function WorkspaceConsole({
  entityKey,
  mode = "list",
  id,
  menuDesign = false,
  inventoryAudit = false,
}: {
  entityKey: string;
  mode?: "list" | "create" | "edit" | "show";
  id?: string;
  menuDesign?: boolean;
  inventoryAudit?: boolean;
}) {
  const e = entities[entityKey],
    context = useRestaurant(),
    mutation = useRestaurantMutation(),
    router = useRouter(),
    pathname = usePathname();
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 20 }),
    [search, setSearch] = useState(""),
    [record, setRecord] = useState<DomainRow | null>(null),
    [creating, setCreating] = useState(false),
    [readOnly, setReadOnly] = useState(false);
  const local = e.source !== "commerce";
  const command = useRef<{ hash: string; key: string } | null>(null);
  function commandKey(body: unknown) {
    const hash = JSON.stringify(body);
    if (command.current?.hash !== hash)
      command.current = { hash, key: crypto.randomUUID() };
    return command.current!.key;
  }
  const params = local
    ? {
        merchantId: context.merchantId,
        ...(entityKey === "recipe" ? {} : { storeId: context.storeId }),
        ...{
          q: search,
          limit: pagination.pageSize,
          offset: pagination.pageSize * pagination.pageIndex,
        },
      }
    : entityKey === "merchant" || entityKey === "member"
      ? {}
      : {
          q: search,
          limit: pagination.pageSize,
          offset: pagination.pageSize * pagination.pageIndex,
          ...(["order", "customer", "fulfillment", "return"].includes(entityKey)
            ? { merchantId: context.merchantId }
            : {}),
          ...(inventoryAudit ? { storeId: context.storeId } : {}),
        };
  const query = useRestaurantQuery<unknown>(
    entityListUrl(entityKey, context.merchantId),
    params,
    {
      enabled:
        entityKey === "merchant" ||
        (!!context.merchantId && (!inventoryAudit || !!context.storeId) &&
          (!local || entityKey === "recipe" || !!context.storeId)),
      raw: true,
    },
  );
  const data = pageData(query.data);
  if (Array.isArray(query.data)) {
    const filtered = data.data.filter((r) =>
      JSON.stringify([r.name, r.title, r.sku, r.role])
        .toLowerCase()
        .includes(search.toLowerCase()),
    );
    data.total = filtered.length;
    data.data = filtered.slice(
      pagination.pageIndex * pagination.pageSize,
      (pagination.pageIndex + 1) * pagination.pageSize,
    );
  }
  const rows = data.data.map((row) => {
    const result = formatDomainRow(
      (row.reservation as DomainRow) ?? row,
    ) as DomainRow;
    return entityKey === "member"
      ? { ...result, id: String(result.userId) }
      : result;
  });
  const selectedId = id ?? record?.id;
  const detailUrl = selectedId
    ? e.source === "hospitality"
      ? "/internal/workspace/" + e.resource + "/" + selectedId
      : e.source === "operation"
        ? "/internal/operation/" + e.resource + "/" + selectedId
        : entityKey === "order"
          ? "/commerce/order/" + selectedId
          : e.source === "commerce" &&
              ["supplier", "purchase"].includes(entityKey)
            ? "/commerce/merchant/" +
              context.merchantId +
              "/procurement/" +
              entityKey +
              "/" +
              selectedId
            : e.source === "commerce" &&
                [
                  "product",
                  "variant",
                  "store",
                  "category",
                  "warehouse",
                  "tax",
                  "promotion",
                ].includes(entityKey)
              ? "/commerce/merchant/" +
                context.merchantId +
                "/" +
                entityKey +
                "/" +
                selectedId +
                "/detail"
              : ""
    : "";
  const detail = useRestaurantQuery<DomainRow>(
    detailUrl,
    {},
    { enabled: !!detailUrl && !!context.merchantId },
  );
  const selected = detail.data
    ? (formatDomainRow(detail.data) as DomainRow)
    : (record ?? rows.find((r) => r.id === id) ?? null);
  const showForm =
    creating ||
    mode === "create" ||
    mode === "edit" ||
    mode === "show" ||
    !!record;
  const editing = !!selected?.id;
  async function save(values: DomainRow) {
    let body: DomainRow = { ...values },
      url = "",
      method: "POST" | "PUT" | "PATCH" = "POST";
    if (e.source === "hospitality") {
      if (entityKey !== "seating") {
        body.merchantId = context.merchantId;
        if (entityKey !== "recipe") body.storeId = context.storeId;
      }
      if (entityKey === "menu")
        body.productIds = (values.productIds as Array<{ value: string }>).map(
          (v) => v.value,
        );
      url =
        "/internal/workspace/" +
        e.resource +
        (editing ? "/" + selected!.id : "");
      method = editing ? "PUT" : "POST";
      body = { data: body, ...(editing ? { version: selected!.version } : {}) };
    } else if (e.source === "operation") {
      url =
        "/internal/operation/" +
        e.resource +
        (editing ? "/" + selected!.id : "");
      method = editing ? "PATCH" : "POST";
      if (entityKey === "table")
        body = {
          ...body,
          ...(editing
            ? { version: selected!.version, active: selected!.active ?? 1 }
            : { merchantId: context.merchantId, storeId: context.storeId }),
        };
    } else {
      url =
        entityKey === "merchant"
          ? "/commerce/merchant" + (editing ? "/" + selected!.id : "")
          : "/commerce/merchant/" +
            context.merchantId +
            "/" +
            e.resource +
            (editing ? "/" + selected!.id : "");
      method = editing ? "PUT" : "POST";
      if (entityKey === "attribute") body.choices = [];
      if (entityKey === "variant" && !editing && body.attributes)
        body.attributes = Object.fromEntries(
          Object.entries(body.attributes as Record<string, unknown>).filter(
            ([, value]) => value !== "" && value !== null,
          ),
        );
      if (entityKey === "member") {
        method = "PUT";
        url = "/commerce/merchant/" + context.merchantId + "/member";
      }
      if (entityKey === "movement") {
        url = "/commerce/merchant/" + context.merchantId + "/inventory/adjust";
        body.idempotencyKey = commandKey(body);
      }
      if (entityKey === "transfer") {
        url =
          "/commerce/merchant/" + context.merchantId + "/inventory/transfer";
        body.idempotencyKey = commandKey(body);
      }
      if (entityKey === "purchase") body.idempotencyKey = commandKey(body);
      if (editing && entityKey === "supplier") body.version = selected!.version;
      if (entityKey === "warehouse") body.storeId = context.storeId;
      if (entityKey === "store")
        body.address = Array.isArray(body.address)
          ? (body.address[0] ?? {})
          : (body.address ?? {});
      if (editing && entityKey === "product") {
        method = "PATCH";
        body = { ...body, version: selected!.version };
      }
      if (editing && entityKey === "variant") {
        method = "PATCH";
        body = { priceMinor: body.priceMinor, version: selected!.version };
      }
    }
    await mutation.mutateAsync({ url, method, body });
    setRecord(null);
    setCreating(false);
    if (mode !== "list") router.push(listPath(pathname));
  }
  const columns: ComponentProps<typeof DataTable<DomainRow>>["columns"] =
    useMemo(
      () => [
        {
          accessorKey: "name",
          header: e.title,
          cell: ({ row }) => (
            <div className="grid min-w-0 gap-1">
              <span className="truncate font-medium">
                {String(
                  row.original.name ??
                    row.original.title ??
                    row.original.sku ??
                    row.original.tableName ??
                    row.original.commerceOrderId ??
                    row.original.memberUserId ??
                    row.original.id ??
                    "",
                )}
              </span>
              <span className="truncate text-xs text-muted-foreground">
                {String(
                  row.original.description ??
                    row.original.code ??
                    row.original.slug ??
                    row.original.id ??
                    "",
                )}
              </span>
            </div>
          ),
        },
        {
          id: "status",
          header: "Trạng thái",
          cell: ({ row }) => (
            <Badge variant="outline">
              {String(
                row.original.status ??
                  (row.original.active === true || row.original.active === 1
                    ? "active"
                    : row.original.active === false || row.original.active === 0
                      ? "inactive"
                      : "—"),
              )}
            </Badge>
          ),
        },
        {
          id: "quantity",
          header: "Số lượng / giá",
          cell: ({ row }) =>
            String(
              row.original.priceMinor ??
                row.original.onHand ??
                row.original.available ??
                row.original.guests ??
                row.original.seats ??
                row.original.servings ??
                row.original.itemCount ??
                "—",
            ),
        },
        {
          id: "date",
          header: "Thời gian",
          cell: ({ row }) =>
            row.original.startsAt
              ? new Date(String(row.original.startsAt)).toLocaleString("vi-VN")
              : row.original.workDate
                ? String(row.original.workDate)
                : "—",
        },
        {
          id: "actions",
          header: "",
          cell: ({ row }) => (
            <div className="flex justify-end gap-1">
              <Button
                variant="ghost"
                size="icon"
                aria-label="Xem"
                onClick={() => {
                  setRecord(row.original);
                  setReadOnly(true);
                }}
              >
                <Eye />
              </Button>
              {e.editable && (
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Sửa"
                  onClick={() => {
                    setRecord(row.original);
                    setReadOnly(false);
                  }}
                >
                  <SquarePen />
                </Button>
              )}
            </div>
          ),
        },
      ],
      [e],
    );
  const auditColumns: ComponentProps<typeof DataTable<DomainRow>>["columns"] = [
    { accessorKey: "createdAt", header: "Thời gian", cell: ({ row }) => row.original.createdAt ? new Date(String(row.original.createdAt)).toLocaleString("vi-VN") : "—" },
    { accessorKey: "warehouseId", header: "Mã kho" },
    { accessorKey: "variantId", header: "Mã biến thể" },
    { accessorKey: "quantity", header: "Nhập / xuất", cell: ({ row }) => {
      const quantity = Number(row.original.quantity);
      return quantity > 0 ? "+" + quantity : String(quantity);
    } },
    { accessorKey: "reason", header: "Lý do" },
  ];
  if (!e) return <p role="alert">Không tìm thấy module.</p>;
  const initial: DomainRow = { ...selected };

  if (entityKey === "menu" && Array.isArray(selected?.productIds))
    initial.productIds = selected.productIds.map((value) => ({ value }));
  const error = query.error ?? detail.error;
  return (
    <section className="space-y-6">
      <BranchSelector />
      {inventoryAudit && !context.storeId ? (
        <p>Chọn chi nhánh để xem nhật ký kho.</p>
      ) : !context.merchantId && entityKey !== "merchant" ? (
        <Card>
          <CardHeader>
            <CardTitle>Chưa có đơn vị kinh doanh</CardTitle>
            <CardDescription>
              Tạo đơn vị trong mục Quản trị trước khi thêm chi nhánh.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <>
          {error && (
            <p role="alert" className="text-destructive">
              {error.message}
            </p>
          )}
          <DataTable
            nav={{
              name: inventoryAudit ? "Nhật ký kiểm kê kho" : menuDesign ? "Thiết kế thực đơn" : e.title,
              description: inventoryAudit ? "Các lần nhập, xuất và điều chỉnh tồn kho tại chi nhánh." : "Dữ liệu từ hệ thống quản lý nhà hàng",
            }}
            columns={inventoryAudit ? auditColumns : columns}
            data={rows}
            rowCount={data.total}
            pagination={pagination}
            onPaginationChange={setPagination}
            enableRowSelection={false}
            loading={query.isLoading}
            search={{
              value: search,
              onValueChange: (v) => {
                setSearch(v);
                setPagination((p) => ({ ...p, pageIndex: 0 }));
              },
              placeholder: "Tìm kiếm…",
            }}
            onReload={() => void query.refetch()}
            onCreate={
              e.create && !inventoryAudit
                ? () => {
                    if (entityKey === "product") {
                      router.push("/manager/menu/item/create");
                      return;
                    }
                    command.current = null;
                    setCreating(true);
                    setReadOnly(false);
                  }
                : undefined
            }
          />
        </>
      )}
      <Dialog
        open={showForm}
        onOpenChange={(open) => {
          if (!open) {
            setCreating(false);
            setRecord(null);
            if (mode !== "list") router.push(listPath(pathname));
          }
        }}
      >
        <DialogContent className="max-h-[85svh] overflow-y-auto sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Chi tiết" : "Thêm"} {e.title.toLowerCase()}
            </DialogTitle>
            <DialogDescription>
              {selected?.id
                ? String(selected.id)
                : "Thông tin sẽ được kiểm tra và lưu trên server."}
            </DialogDescription>
          </DialogHeader>
          {detail.isLoading ? (
            <p>Đang tải…</p>
          ) : (mode === "edit" || mode === "show") && !selected ? (
            <p role="alert">Không tìm thấy bản ghi hoặc bạn không có quyền.</p>
          ) : (
            <>
              {e.fields.length > 0 && !readOnly && mode !== "show" ? (
                <RecordForm
                  key={
                    String(selected?.id ?? "new") +
                    String(selected?.version ?? "")
                  }
                  fields={
                    menuDesign ? [...e.fields, ...menuDesignFields] : e.fields
                  }
                  initial={initial}
                  pending={mutation.isPending}
                  onSubmit={save}
                  preview={
                    menuDesign
                      ? (values) => <MenuDesignPreview values={values} />
                      : undefined
                  }
                />
              ) : (
                <dl className="grid gap-3">
                  {Object.entries(selected ?? {}).map(([k, v]) => (
                    <div
                      key={k}
                      className="grid gap-1 border-b pb-2 sm:grid-cols-3"
                    >
                      <dt className="text-muted-foreground">{k}</dt>
                      <dd className="break-words whitespace-pre-wrap sm:col-span-2">
                        {typeof v === "object"
                          ? JSON.stringify(v, null, 2)
                          : String(v ?? "—")}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
              <RecordActions
                entityKey={entityKey}
                row={selected}
                onSaved={() => {
                  setRecord(null);
                }}
              />
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
function RecordActions({
  entityKey: key,
  row,
  onSaved,
}: {
  entityKey: string;
  row: DomainRow | null;
  onSaved: () => void;
}) {
  const mutation = useRestaurantMutation(),
    ctx = useRestaurant(),
    [orderId, setOrderId] = useState(""),
    [confirm, setConfirm] = useState<{
      url: string;
      body: unknown;
      method: "POST" | "PUT" | "PATCH" | "DELETE";
    } | null>(null);
  if (!row?.id) return null;
  function action(
    label: string,
    url: string,
    body: unknown,
    method: "POST" | "PUT" | "PATCH" | "DELETE" = "POST",
  ) {
    return (
      <Button
        key={label}
        variant="outline"
        disabled={mutation.isPending}
        onClick={() => setConfirm({ url, body, method })}
      >
        {label}
      </Button>
    );
  }
  return (
    <div className="space-y-4 border-t pt-4">
      <div className="flex flex-wrap gap-2">
        {key === "kitchen" &&
          (
            {
              queued: ["preparing", "cancelled"],
              preparing: ["ready", "cancelled"],
              ready: ["served"],
            } as Record<string, string[]>
          )[String(row.status)]?.map((s) =>
            action(
              s,
              "/internal/operation/kitchen/" + row.id,
              { version: row.version, status: s },
              "PATCH",
            ),
          )}
        {key === "reservation" &&
          (
            {
              confirmed: ["seated", "cancelled", "no_show"],
              seated: ["completed"],
            } as Record<string, string[]>
          )[String(row.status)]?.map((s) =>
            action(
              s,
              "/internal/booking/" + row.id,
              { version: row.version, status: s },
              "PATCH",
            ),
          )}
        {key === "seating" && row.status === "open" && (
          <>
            <Input
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              placeholder="ID đơn Commerce"
            />
            {action(
              "Gắn đơn",
              "/internal/workspace/seating/" + row.id + "/order",
              { commerceOrderId: orderId },
            )}
            {action(
              "Đóng bàn",
              "/internal/workspace/seating/" + row.id + "/close",
              { version: row.version },
            )}
          </>
        )}
        {key === "table" &&
          action("Mở phiên bàn", "/internal/workspace/seating", {
            data: { tableId: row.id },
          })}
        {key === "recipe" && <RecipeCost id={String(row.id)} />}
        {key === "product" &&
          action(
            row.status === "active" ? "Lưu nháp" : "Xuất bản",
            "/commerce/merchant/" + ctx.merchantId + "/product/" + row.id,
            {
              version: row.version,
              status: row.status === "active" ? "draft" : "active",
            },
            "PATCH",
          )}
        {key === "variant" &&
          action(
            row.active ? "Tạm ngừng" : "Kích hoạt",
            "/commerce/merchant/" + ctx.merchantId + "/variant/" + row.id,
            { version: row.version, active: !row.active },
            "PATCH",
          )}
        {key === "member" &&
          action(
            "Gỡ thành viên",
            "/commerce/merchant/" + ctx.merchantId + "/member",
            { userId: row.userId ?? row.id, role: null },
            "PUT",
          )}
        {key === "purchase" &&
          (
            {
              draft: ["sent", "cancelled"],
              sent: ["received", "cancelled"],
            } as Record<string, string[]>
          )[String(row.status)]?.map((status) =>
            action(
              status,
              "/commerce/merchant/" + ctx.merchantId + "/purchase/" + row.id,
              { version: row.version, status },
              "PATCH",
            ),
          )}
        {["store", "category", "warehouse", "promotion", "tax"].includes(key) &&
          action(
            row.active ? "Tạm ngừng" : "Kích hoạt",
            "/commerce/merchant/" +
              ctx.merchantId +
              "/" +
              key +
              "/" +
              row.id +
              "/state",
            { active: !row.active },
            "PATCH",
          )}
        {entities[key]?.source === "hospitality" &&
          key !== "seating" &&
          action(
            "Xóa",
            "/internal/workspace/" + key + "/" + row.id,
            { version: row.version },
            "DELETE",
          )}
      </div>
      {key === "order" && <OrderOperations id={String(row.id)} />}{" "}
      {key === "product" && (
        <ProductImageEditor
          id={String(row.id)}
          version={Number(row.version)}
          images={
            Array.isArray(row.mediaAssetIds)
              ? (row.mediaAssetIds as string[])
              : []
          }
          onSaved={onSaved}
        />
      )}{" "}
      {confirm && (
        <Card>
          <CardHeader>
            <CardTitle>Xác nhận thao tác</CardTitle>
            <CardDescription>
              Thay đổi này sẽ được lưu vào hệ thống.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex gap-3">
            <Button
              disabled={mutation.isPending}
              onClick={async () => {
                await mutation.mutateAsync(confirm);
                setConfirm(null);
                onSaved();
              }}
            >
              Xác nhận
            </Button>
            <Button variant="outline" onClick={() => setConfirm(null)}>
              Quay lại
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
