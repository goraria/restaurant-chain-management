"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@gorth-com/primitive/custom/button";
import { Input } from "@gorth-com/primitive/default/input";
import { Label } from "@gorth-com/primitive/default/label";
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
  const [store, setStore] = useState(params.get("store") ?? ""),
    [start, setStart] = useState(""),
    [end, setEnd] = useState(""),
    [guests, setGuests] = useState(2),
    [table, setTable] = useState(""),
    [criteria, setCriteria] = useState<Record<string, unknown> | null>(null),
    [done, setDone] = useState(false),
    [error, setError] = useState("");
  const availability = useRestaurantQuery<
    Array<{ id: string; name: string; seats: number }>
  >("/restaurant/table/availability", criteria ?? {}, {
    public: true,
    enabled: !!criteria,
  });
  function search(e: FormEvent) {
    e.preventDefault();
    setTable("");
    setError("");
    if (!store || !start || !end || Date.parse(end) <= Date.parse(start)) {
      setError("Chọn chi nhánh và khoảng thời gian hợp lệ.");
      return;
    }
    setCriteria({
      storeId: store,
      startsAt: new Date(start).toISOString(),
      endsAt: new Date(end).toISOString(),
      guests,
    });
  }
  async function book() {
    if (!auth.authenticated) {
      await auth.login("/booking");
      return;
    }
    try {
      await mutation.mutateAsync({
        url: "/restaurant/booking",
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
          <form onSubmit={search} className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label>Chi nhánh</Label>
              <Select
                value={store}
                onValueChange={(v) => {
                  setStore(v ?? "");
                  setCriteria(null);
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
            </div>
            <div className="grid gap-2">
              <Label htmlFor="guests">Số khách</Label>
              <Input
                id="guests"
                type="number"
                min={1}
                max={100}
                value={guests}
                onChange={(e) => {
                  setGuests(Number(e.target.value));
                  setCriteria(null);
                }}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="booking-start">Bắt đầu</Label>
              <Input
                id="booking-start"
                type="datetime-local"
                required
                value={start}
                onChange={(e) => {
                  setStart(e.target.value);
                  setCriteria(null);
                }}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="booking-end">Kết thúc</Label>
              <Input
                id="booking-end"
                type="datetime-local"
                required
                value={end}
                onChange={(e) => {
                  setEnd(e.target.value);
                  setCriteria(null);
                }}
              />
            </div>
            <Button type="submit">Kiểm tra bàn trống</Button>
          </form>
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
  const q = useRestaurantQuery<Booking[]>("/restaurant/booking"),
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
                  url: "/restaurant/booking/" + confirm.id,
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
