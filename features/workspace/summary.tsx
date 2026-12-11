"use client";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@gorth-com/primitive/default/card";
import { Button } from "@gorth-com/primitive/custom/button";
import { useRestaurant } from "@/providers/restaurant";
import { BranchSelector } from "@/features/workspace/console";
import { useRestaurantQuery } from "@/queries/workspace";
import { formatMinorPrice } from "@/utils/restaurant";
export interface Summary {
  currency: string;
  orders: number;
  customers: number;
  paidMinor: number;
  refundedMinor: number;
  days: Array<{ day: string; orders: number; paidMinor: number }>;
}
export function RestaurantSummary() {
  const context = useRestaurant();
  const q = useRestaurantQuery<Summary>(
    "/commerce/merchant/" + context.merchantId + "/summary",
    {},
    { enabled: !!context.merchantId },
  );
  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Tổng quan vận hành
        </h1>
        <p className="mt-2 text-muted-foreground">
          Đơn hàng và thanh toán trong 30 ngày gần nhất.
        </p>
      </div>
      <BranchSelector />
      {q.error && (
        <p role="alert" className="text-destructive">
          {q.error.message}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Đơn hàng", q.data?.orders ?? "—"],
          ["Khách hàng", q.data?.customers ?? "—"],
          [
            "Đã thu",
            q.data ? formatMinorPrice(q.data.paidMinor, q.data.currency) : "—",
          ],
          [
            "Đã hoàn",
            q.data
              ? formatMinorPrice(q.data.refundedMinor, q.data.currency)
              : "—",
          ],
        ].map(([title, value]) => (
          <Card key={title}>
            <CardHeader>
              <CardDescription>{title}</CardDescription>
            </CardHeader>
            <CardContent className="text-3xl font-semibold">
              {value}
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Hoạt động theo ngày</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {q.data?.days.length ? (
            q.data.days.map((d) => (
              <div
                key={d.day}
                className="grid grid-cols-3 gap-4 border-b py-2 text-sm"
              >
                <span>{d.day}</span>
                <span>{d.orders} đơn</span>
                <span className="text-right">
                  {formatMinorPrice(d.paidMinor, q.data!.currency)}
                </span>
              </div>
            ))
          ) : (
            <p className="text-muted-foreground">
              Chưa có dữ liệu cho khoảng thời gian này.
            </p>
          )}
        </CardContent>
      </Card>
      <div className="flex flex-wrap gap-3">
        {[
          ["Đơn hàng", "/manager/order"],
          ["Đặt bàn", "/manager/customer/reservation"],
          ["Kho", "/warehouse/inventory/balance"],
          ["Nhật ký", "/manager/analytics/reports"],
        ].map(([label, url]) => (
          <Button
            key={url}
            variant="outline"
            nativeButton={false}
            render={<Link href={url} />}
          >
            {label}
          </Button>
        ))}
      </div>
    </section>
  );
}
