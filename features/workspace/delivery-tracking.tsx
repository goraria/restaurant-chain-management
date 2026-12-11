"use client";

import { useState } from "react";
import { Badge } from "@gorth-com/primitive/default/badge";
import { Button } from "@gorth-com/primitive/custom/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@gorth-com/primitive/default/card";
import { Input } from "@gorth-com/primitive/default/input";
import { Spinner } from "@gorth-com/primitive/default/spinner";
import { useRestaurant } from "@/providers/restaurant";
import { useRestaurantQuery } from "@/queries/workspace";
import { BranchSelector } from "@/features/workspace/console";
import { OrderOperations } from "@/features/workspace/order-operations";
import { EmptyState } from "@/components/restaurant/empty-state";

interface TrackingPage {
  data: Array<{
    id: string;
    name: string;
    status: string;
    itemCount: number;
    createdAt: string | null;
  }>;
  pagination?: { hasMore: boolean };
  total?: number;
}

export function DeliveryTracking({ orders }: { orders: boolean }) {
  const { merchantId, storeId } = useRestaurant();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState("");
  const limit = 12;
  const list = useRestaurantQuery<TrackingPage>(
    orders
      ? "/external/commerce/studio/order"
      : "/external/commerce/studio/fulfillment",
    { merchantId, storeId, limit, offset: page * limit, q: search },
    { enabled: !!merchantId && !!storeId, raw: true },
  );
  const title = orders ? "Theo dõi đơn hàng" : "Điều phối giao hàng";
  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <BranchSelector />
      {!merchantId || !storeId ? (
        <EmptyState
          title="Chọn chi nhánh"
          description="Chọn chi nhánh để xem tiến độ."
        />
      ) : (
        <>
          <Input
            type="search"
            aria-label="Tìm theo mã"
            placeholder="Tìm theo mã…"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(0);
              setSelected("");
            }}
          />
          {list.isLoading && <Spinner aria-label="Đang tải" />}
          {list.isError && (
            <Button
              variant="outline"
              className="self-start"
              onClick={() => void list.refetch()}
            >
              Tải lại dữ liệu
            </Button>
          )}
          {list.data && !list.data.data.length && (
            <EmptyState
              title="Chưa có bản ghi"
              description="Thử tìm bằng mã khác hoặc đổi chi nhánh."
            />
          )}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.data?.data.map((entry) => (
              <Card key={entry.id} size="sm">
                <CardHeader>
                  <CardTitle className="break-all">{entry.name}</CardTitle>
                </CardHeader>
                <CardContent className="items-start">
                  <Badge variant="secondary">{entry.status}</Badge>
                  <p>{entry.itemCount} sản phẩm</p>
                  {entry.createdAt && (
                    <p>{new Date(entry.createdAt).toLocaleString("vi-VN")}</p>
                  )}
                  {orders && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelected(entry.id)}
                    >
                      Xem tiến độ
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              disabled={page === 0}
              onClick={() => {
                setPage(page - 1);
                setSelected("");
              }}
            >
              Trang trước
            </Button>
            <Button
              variant="outline"
              disabled={
                !(
                  list.data?.pagination?.hasMore ??
                  (list.data?.total ?? 0) > (page + 1) * limit
                )
              }
              onClick={() => {
                setPage(page + 1);
                setSelected("");
              }}
            >
              Trang sau
            </Button>
          </div>
          {orders && selected && (
            <OrderOperations key={selected} id={selected} />
          )}
        </>
      )}
    </section>
  );
}
