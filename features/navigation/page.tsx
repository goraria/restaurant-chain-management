"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@gorth-com/primitive/custom/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@gorth-com/primitive/default/card";
import { Spinner } from "@gorth-com/primitive/default/spinner";
import { restaurantPages } from "@/features/navigation/manifest";
import { WorkspaceConsole } from "@/features/workspace/console";
import {
  RestaurantHome,
  MenuCatalog,
  StoreDirectory,
  RestaurantStore,
  RestaurantGallery,
} from "@/features/public/catalog";
import { BookingView, MyBookingView } from "@/features/public/booking";
import { ContentView } from "@/features/public/content";
import { ServiceFeed } from "@/features/platform/feed";
import { CartView } from "@/features/commerce/cart";
import { ProductDetailView } from "@/features/commerce/product-detail";
import { OrderListView } from "@/features/commerce/order-list";
import { OrderDetailView } from "@/features/commerce/order-detail";
import { RestaurantSummary } from "@/features/workspace/summary";
import { useAuth } from "@/hooks/use-auth";
import { authUrl } from "@/utils/environment";
import { SellerProductForm } from "@/components/form/seller-product";
import { SupportView } from "@/features/platform/support";
import { useRestaurant } from "@/providers/restaurant";
import { OrderOperations } from "@/features/workspace/order-operations";
import { OperationsSummary } from "@/features/workspace/operations-summary";
import { LoyaltyView } from "@/features/workspace/loyalty";
import { StaffReport } from "@/features/workspace/report";
import { OrganizationWorkspace } from "@/features/organization";
import { OrganizationRecord } from "@/features/organization/record";
import { BusinessWorkspace } from "@/features/business";
import { PaymentResult } from "@/features/payment/result";
import { DeliveryTracking } from "@/features/workspace/delivery-tracking";
import { RestaurantAnalytics } from "@/features/workspace/analytics";

const ssoAccountPaths: Readonly<Record<string, string>> = {
  "/forgot-password": "/auth/forgot-password",
  "/reset-password": "/auth/reset-password",
  "/change-password": "/auth/change-password",
  "/verify-email": "/auth/verify",
};
export function RestaurantPage({
  routePath,
  params = {},
}: {
  routePath: string;
  params?: Record<string, string | string[]>;
}) {
  const context = useRestaurant();
  const spec = restaurantPages.find((p) => p.path === routePath),
    id = typeof params.id === "string" ? params.id : "";
  if (!spec) return <p role="alert">Không tìm thấy trang.</p>;
  if (
    routePath === "/admin/organization/[id]" ||
    routePath === "/admin/organization/edit/[id]" ||
    routePath === "/admin/organization/create"
  )
    return (
      <OrganizationRecord
        id={id}
        mode={
          spec.mode === "edit"
            ? "edit"
            : spec.mode === "create"
              ? "create"
              : "show"
        }
      />
    );
  if (routePath.startsWith("/admin/organization"))
    return (
      <OrganizationWorkspace
        initialSection={
          routePath.includes("/membership") ? "member" : "organization"
        }
      />
    );
  if (spec.entity === "member")
    return <OrganizationWorkspace initialSection="team-member" />;
  if (spec.entity === "merchant" || spec.entity === "store")
    return <BusinessWorkspace resource={spec.entity} />;
  if (routePath.endsWith("/loyalty"))
    return <LoyaltyView key={context.merchantId} />;
  if (routePath === "/manager/staff/reviews") return <StaffReport />;
  if (
    routePath === "/manager/analytics/revenue" ||
    routePath === "/manager/analytics/trends"
  )
    return <RestaurantAnalytics revenue={routePath.endsWith("/revenue")} />;
  if (
    routePath === "/manager/delivery" ||
    routePath === "/manager/order/tracking"
  )
    return (
      <DeliveryTracking
        key={context.merchantId + ":" + context.storeId}
        orders={routePath === "/manager/order/tracking"}
      />
    );
  if (
    spec.feature === "workspace" &&
    spec.entity === "product" &&
    spec.mode === "create"
  )
    return <SellerProductForm />;
  if (spec.feature === "workspace")
    return (
      <WorkspaceConsole
        key={routePath + id + context.merchantId + context.storeId}
        entityKey={spec.entity!}
        mode={spec.mode}
        id={id || undefined}
        menuDesign={routePath === "/manager/menu/design"}
        inventoryAudit={routePath === "/warehouse/inventory/audit"}
      />
    );
  switch (spec.feature) {
    case "home":
      return <RestaurantHome />;
    case "menu":
      return <MenuCatalog />;
    case "gallery":
      return <RestaurantGallery />;
    case "store-list":
      return <StoreDirectory />;
    case "store":
      return <RestaurantStore id={id} />;
    case "product":
      return <ProductDetailView slug={id} />;
    case "booking":
      return <BookingView />;
    case "my-booking":
      return <MyBookingView />;
    case "cart":
      return <CartView />;
    case "pos":
      return (
        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Quầy đặt món</CardTitle>
              <CardDescription>
                Chọn món, xác nhận giỏ và thanh toán. Đơn đã trả tiền có thể gắn
                vào phiên bàn và gửi bếp.
              </CardDescription>
            </CardHeader>
          </Card>
          <MenuCatalog />
          <CartView />
        </div>
      );
    case "order-list":
      return <OrderListView />;
    case "order":
      return (
        <div className="space-y-8">
          <OrderDetailView id={id} />
          <OrderOperations id={id} customer />
        </div>
      );
    case "summary":
      return /^\/(staff|employee|warehouse|supplier)(\/|$)/.test(routePath) ? (
        <OperationsSummary
          section={
            routePath.startsWith("/warehouse")
              ? "warehouse"
              : routePath.startsWith("/supplier")
                ? "supplier"
                : "staff"
          }
        />
      ) : (
        <RestaurantSummary />
      );
    case "account":
      return <AccountHome />;
    case "notification":
      return <ServiceFeed kind="notification" />;
    case "payment":
      if (routePath === "/payment/success" || routePath === "/payment/failure")
        return (
          <PaymentResult expectedSuccess={routePath === "/payment/success"} />
        );
      return <ServiceFeed kind="payment" />;
    case "favorite":
      return <ServiceFeed kind="favorite" />;
    case "review":
      return <ServiceFeed kind="review" />;
    case "support":
      return <SupportView conversationId={id || undefined} />;
    case "content":
      return (
        <ContentView kind={routePath === "/contact" ? "contact" : undefined} />
      );
    case "profile":
      return <AccountProfile />;
    case "auth":
      return <CentralAuthentication routePath={routePath} />;
    case "directory":
      return <PageDirectory />;
    case "upload":
      return <SellerProductForm />;
    case "loading":
      return (
        <div className="grid min-h-96 place-items-center">
          <Spinner className="size-9" />
        </div>
      );
    case "about":
      return (
        <Card>
          <CardHeader>
            <CardTitle>Gorth Restaurant</CardTitle>
            <CardDescription>
              Thực đơn, đặt bàn và vận hành nhà hàng trong một hệ thống.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p>
              Khách hàng có thể xem chi nhánh, đặt món, theo dõi đơn và quản lý
              lịch đặt bàn. Nhân viên sử dụng không gian làm việc được cấp quyền
              theo đơn vị kinh doanh.
            </p>
          </CardContent>
        </Card>
      );
    case "privacy":
      return <ContentView kind="policy" />;
    case "terms":
      return <ContentView kind="policy" />;
    case "error":
    case "denied":
    case "maintenance":
      return (
        <Card>
          <CardHeader>
            <CardTitle>
              {spec.feature === "denied"
                ? "Bạn không có quyền truy cập"
                : "Không thể tiếp tục"}
            </CardTitle>
            <CardDescription>
              Vui lòng kiểm tra quyền hoặc thử lại.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button nativeButton={false} render={<Link href="/" />}>
              Về trang chủ
            </Button>
          </CardContent>
        </Card>
      );
    default:
      return <p role="alert">Module chưa được cấu hình.</p>;
  }
}
function AccountHome() {
  const auth = useAuth();
  return (
    <section className="space-y-6">
      <h1 className="text-3xl font-bold">Xin chào, {auth.account?.name}</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          ["Đơn của tôi", "/customer/order"],
          ["Đặt bàn", "/customer/reservation"],
          ["Không gian quản lý", "/manager"],
          ["Ca làm", "/staff/schedule"],
          ["Thông báo", "/notification"],
          ["Hồ sơ", "/profile"],
        ].map(([title, href]) => (
          <Card key={href}>
            <CardHeader>
              <CardTitle>{title}</CardTitle>
            </CardHeader>
            <CardContent>
              <Button
                nativeButton={false}
                render={<Link href={href} />}
                variant="outline"
              >
                Mở
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
function AccountProfile() {
  const auth = useAuth();
  return (
    <Card>
      <CardHeader>
        <CardTitle>Hồ sơ & cài đặt</CardTitle>
        <CardDescription>
          {auth.account?.name} · {auth.account?.email}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-3">
        <Button
          nativeButton={false}
          render={
            <a
              href={authUrl ? new URL("/settings", authUrl).href : "/sign-in"}
            />
          }
        >
          Quản lý tài khoản Gorth
        </Button>
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href="/account/subscription" />}
        >
          Gói dịch vụ
        </Button>
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href="/notification" />}
        >
          Thông báo
        </Button>
        <Button variant="outline" onClick={() => void auth.logout("/")}>
          Đăng xuất
        </Button>
      </CardContent>
    </Card>
  );
}
function CentralAuthentication({ routePath }: { routePath: string }) {
  const auth = useAuth(),
    params = useSearchParams();
  const accountPath = ssoAccountPaths[routePath];
  const back = params.get("returnTo");
  const safe =
    back?.startsWith("/") && !back.startsWith("//") ? back : "/account";
  return (
    <Card className="mx-auto max-w-lg">
      <CardHeader>
        <CardTitle>
          {routePath.includes("sign-up") ? "Tạo tài khoản" : "Tài khoản Gorth"}
        </CardTitle>
        <CardDescription>
          Đăng nhập và bảo mật được quản lý tại Gorth SSO.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button
          className="w-full"
          disabled={auth.loading || auth.signingIn}
          onClick={() => void auth.login(safe)}
        >
          Tiếp tục với Gorth
        </Button>
        {auth.error && <p role="alert">{auth.error.message}</p>}
        {accountPath && authUrl ? (
          <Button
            variant="link"
            nativeButton={false}
            render={<a href={new URL(accountPath, authUrl).href} />}
          >
            Mở trang bảo mật tại SSO
          </Button>
        ) : null}
      </CardContent>
    </Card>
  );
}
function PageDirectory() {
  return (
    <section className="space-y-5">
      <h1 className="text-3xl font-bold">Tất cả tính năng</h1>
      <div className="grid gap-2 md:grid-cols-3">
        {restaurantPages
          .filter((p) => !p.path.includes("[") && !p.path.includes("/create"))
          .map((p) => (
            <Link
              className="rounded-lg border p-3 text-sm hover:bg-accent"
              key={p.path}
              href={p.path}
            >
              {p.path}
            </Link>
          ))}
      </div>
    </section>
  );
}
