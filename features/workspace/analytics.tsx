"use client";

import { Badge } from "@gorth-com/primitive/default/badge";
import { Button } from "@gorth-com/primitive/custom/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@gorth-com/primitive/default/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@gorth-com/primitive/default/table";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@gorth-com/primitive/custom/tabs";
import { Spinner } from "@gorth-com/primitive/default/spinner";
import { useRestaurant } from "@/providers/restaurant";
import { useRestaurantQuery } from "@/queries/workspace";
import { BranchSelector } from "@/features/workspace/console";
import { EmptyState } from "@/components/restaurant/empty-state";
import type { Summary } from "@/features/workspace/summary";
import { formatMinorPrice } from "@/utils/restaurant";

export function RestaurantAnalytics({ revenue }: { revenue: boolean }) {
  const { merchantId } = useRestaurant();
  const result = useRestaurantQuery<Summary>(
    "/external/commerce/merchant/" + merchantId + "/summary",
    {},
    { enabled: !!merchantId },
  );
  const data = result.data;
  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">
        {revenue ? "Báo cáo doanh thu" : "Xu hướng kinh doanh"}
      </h1>
      <BranchSelector />
      {!merchantId && (
        <EmptyState
          title="Chọn đơn vị kinh doanh"
          description="Báo cáo tổng hợp theo đơn vị đã chọn."
        />
      )}
      {result.isLoading && <Spinner aria-label="Đang tải báo cáo" />}
      {result.isError && (
        <Button
          variant="outline"
          className="self-start"
          onClick={() => void result.refetch()}
        >
          Tải lại báo cáo
        </Button>
      )}
      {data && (
        <Tabs defaultValue={revenue ? "timeline" : "overview"}>
          <TabsList aria-label="Phân tích kinh doanh">
            <TabsTrigger value="overview">Tổng quan</TabsTrigger>
            <TabsTrigger value="timeline">Theo thời gian</TabsTrigger>
          </TabsList>
          <TabsContent value="overview" className="grid gap-4 sm:grid-cols-2">
            {[
              ["Đơn hàng", data.orders],
              ["Khách hàng", data.customers],
              ["Đã thu", formatMinorPrice(data.paidMinor, data.currency)],
              ["Đã hoàn", formatMinorPrice(data.refundedMinor, data.currency)],
            ].map(([label, value]) => (
              <Card key={label}>
                <CardHeader>
                  <CardTitle>{label}</CardTitle>
                  <CardDescription>30 ngày gần nhất</CardDescription>
                </CardHeader>
                <CardContent>
                  <strong className="text-2xl">{value}</strong>
                </CardContent>
              </Card>
            ))}
          </TabsContent>
          <TabsContent value="timeline">
            <Card>
              <CardHeader>
                <CardTitle>Kết quả theo ngày</CardTitle>
                <CardDescription>
                  Tổng hợp toàn đơn vị trong 30 ngày gần nhất theo UTC.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {data.days.length ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Ngày</TableHead>
                        <TableHead>Đơn hàng</TableHead>
                        <TableHead className="text-right">Đã thu</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.days.map((day) => (
                        <TableRow key={day.day}>
                          <TableCell>
                            <time dateTime={day.day}>{day.day}</time>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary">{day.orders}</Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            {formatMinorPrice(day.paidMinor, data.currency)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <EmptyState
                    title="Chưa có giao dịch"
                    description="Dữ liệu sẽ xuất hiện khi đơn hàng phát sinh."
                  />
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </section>
  );
}
