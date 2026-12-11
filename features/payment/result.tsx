"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@gorth-com/primitive/custom/button";
import {
  CircleAlert,
  CircleCheck,
  Clock3,
} from "@gorth-com/primitive/cores/lucide";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@gorth-com/primitive/default/card";
import { Spinner } from "@gorth-com/primitive/default/spinner";
import { useAuth } from "@/hooks/use-auth";
import { useOrderPaymentQuery } from "@/queries/payment";

export function PaymentResult({
  expectedSuccess,
}: {
  expectedSuccess: boolean;
}) {
  const params = useSearchParams();
  const auth = useAuth();
  const orderId = params.get("orderId") ?? "";
  const validId = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(
    orderId,
  );
  const result = useOrderPaymentQuery({
    orderId,
    enabled: validId && auth.authenticated,
  });
  const payment = result.data?.data[0];
  const success = payment?.status === "succeeded";
  const failure =
    payment?.status === "failed" || payment?.status === "cancelled";

  return (
    <Card className="mx-auto w-full max-w-lg">
      <CardHeader>
        {success ? (
          <CircleCheck aria-hidden />
        ) : failure ? (
          <CircleAlert aria-hidden />
        ) : (
          <Clock3 aria-hidden />
        )}
        <CardTitle>
          {success
            ? "Thanh toán thành công"
            : failure
              ? "Thanh toán chưa hoàn tất"
              : "Kết quả thanh toán"}
        </CardTitle>
        <CardDescription>
          {success
            ? "Khoản thanh toán đã được xác nhận."
            : failure
              ? "Bạn có thể mở đơn hàng để thanh toán lại."
              : expectedSuccess
                ? "Kiểm tra trạng thái thanh toán của đơn hàng."
                : "Kiểm tra trạng thái trước khi thanh toán lại."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {auth.loading || result.isLoading ? (
          <Spinner aria-label="Đang kiểm tra thanh toán" />
        ) : result.isError ? (
          <p role="alert">Chưa tải được kết quả thanh toán.</p>
        ) : payment && !success && !failure ? (
          <p>Trạng thái hiện tại: {payment.status}.</p>
        ) : !success && !failure ? (
          <p>Chưa có giao dịch được xác nhận cho đơn hàng này.</p>
        ) : null}
      </CardContent>
      <CardFooter className="flex flex-wrap gap-2">
        <Button
          nativeButton={false}
          render={
            <Link
              href={
                validId ? `/order/${orderId}?payment=return` : "/customer/order"
              }
            />
          }
        >
          {validId ? "Xem đơn hàng" : "Danh sách đơn hàng"}
        </Button>
        {validId && !success && (
          <Button
            variant="outline"
            disabled={!auth.authenticated || result.isFetching}
            onClick={() => void result.refetch()}
          >
            Kiểm tra lại
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
