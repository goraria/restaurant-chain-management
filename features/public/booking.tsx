"use client";
import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@gorth-com/primitive/custom/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@gorth-com/primitive/default/select";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@gorth-com/primitive/default/card";
import { useStoreListQuery } from "@/queries/restaurant";
import { useRestaurantQuery, useRestaurantMutation } from "@/queries/workspace";
import { BookingAvailabilityForm } from "@/components/form/booking-availability";
import { useAuth } from "@/hooks/use-auth";
interface Booking {
  id: string;
  tableName: string;
  startsAt: string;
  endsAt: string;
  guests: number;
  status: string;
  version: number;
}
export function BookingView() {
  const auth = useAuth(),
    params = useSearchParams(),
    stores = useStoreListQuery(undefined),
    mutation = useRestaurantMutation();
  const [table, setTable] = useState(""),
    [criteria, setCriteria] = useState<Record<string, unknown> | null>(null),
    [done, setDone] = useState(false),
    [error, setError] = useState("");
  const availability = useRestaurantQuery<
    Array<{ id: string; name: string; seats: number }>
  >("/internal/table/availability", criteria ?? {}, {
    public: true,
    enabled: !!criteria,
  });
  async function book() {
    if (!auth.authenticated) {
      await auth.login("/booking");
      return;
    }
    try {
      await mutation.mutateAsync({
        url: "/internal/booking",
        body: {
          tableId: table,
          startsAt: criteria!.startsAt,
          endsAt: criteria!.endsAt,
          guests: criteria!.guests,
        },
      });
      setDone(true);
      setTable("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không thể đặt bàn.");
    }
  }
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-3xl">Đặt bàn</CardTitle>
          <CardDescription>
            Chọn chi nhánh và kiểm tra chỗ trống. Server sẽ xác nhận lại để
            tránh đặt trùng.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <BookingAvailabilityForm
            initialStore={params.get("store") ?? ""}
            stores={stores.data ?? []}
            onChange={() => setCriteria(null)}
            onSubmit={(criteria) => {
              setTable("");
              setError("");
              setCriteria(criteria);
            }}
          />
          {criteria && (
            <div className="grid gap-3">
              <Select value={table} onValueChange={(v) => setTable(v ?? "")}>
                <SelectTrigger className="w-full">
                  <SelectValue
                    placeholder={
                      availability.isFetching ? "Đang kiểm tra…" : "Chọn bàn"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {availability.data?.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.name} · {t.seats} chỗ
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {availability.error && (
                <p role="alert">{availability.error.message}</p>
              )}
              {availability.data?.length === 0 && (
                <p>Không còn bàn trống trong khoảng giờ này.</p>
              )}
              <Button
                disabled={auth.signingIn || !table || mutation.isPending}
                onClick={() => void book()}
              >
                {auth.authenticated
                  ? "Xác nhận đặt bàn"
                  : "Đăng nhập để đặt bàn"}
              </Button>
            </div>
          )}
          {error && (
            <p role="alert" className="text-destructive">
              {error}
            </p>
          )}
          {done && (
            <p role="status">
              Đã đặt bàn thành công.{" "}
              <Link href="/customer/reservation" className="underline">
                Xem đặt bàn
              </Link>
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
export function MyBookingView() {
  const q = useRestaurantQuery<Booking[]>("/internal/booking"),
    m = useRestaurantMutation(),
    [confirm, setConfirm] = useState<Booking | null>(null);
  return (
    <section className="space-y-5">
      <h1 className="text-3xl font-bold">Đặt bàn của tôi</h1>
      {q.error && <p role="alert">{q.error.message}</p>}
      {q.data?.length === 0 && <p>Chưa có đặt bàn nào.</p>}
      {q.data?.map((b) => (
        <Card key={b.id}>
          <CardHeader>
            <CardTitle>{b.tableName}</CardTitle>
            <CardDescription>
              {new Date(b.startsAt).toLocaleString("vi-VN")} · {b.guests} khách
              · {b.status}
            </CardDescription>
          </CardHeader>
          {b.status === "confirmed" && (
            <CardContent>
              <Button variant="outline" onClick={() => setConfirm(b)}>
                Hủy đặt bàn
              </Button>
            </CardContent>
          )}
        </Card>
      ))}
      {confirm && (
        <Card>
          <CardHeader>
            <CardTitle>Hủy đặt bàn {confirm.tableName}?</CardTitle>
          </CardHeader>
          <CardContent className="flex gap-3">
            <Button
              disabled={m.isPending}
              onClick={async () => {
                await m.mutateAsync({
                  url: "/internal/booking/" + confirm.id,
                  method: "PATCH",
                  body: { version: confirm.version, status: "cancelled" },
                });
                setConfirm(null);
              }}
            >
              Xác nhận hủy
            </Button>
            <Button variant="outline" onClick={() => setConfirm(null)}>
              Giữ đặt bàn
            </Button>
          </CardContent>
        </Card>
      )}
    </section>
  );
}
