"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { AppSidebar } from "@gorth-com/primitive/dashboard/app-sidebar";
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@gorth-com/primitive/custom/sidebar";
import { Header } from "@gorth-com/primitive/layouts/header";
import { Button } from "@gorth-com/primitive/custom/button";
import {
  Store,
  ChefHat,
  Users,
  Warehouse,
  Building2,
  MessageCircle,
} from "@gorth-com/primitive/cores/lucide";
import { useAuth } from "@/hooks/use-auth";
import { appGlobal } from "@/utils/constant";
import { RestaurantCopyright } from "@/layouts/copyright";
const sections = [
  {
    title: "Quản lý",
    url: "/manager",
    icon: Store,
    items: [
      ["Tổng quan", "/manager"],
      ["Thực đơn", "/manager/menu/item"],
      ["Danh mục", "/manager/menu/category"],
      ["Thuộc tính SKU", "/manager/menu/attribute"],
      ["Lịch thực đơn", "/manager/menu/schedule"],
      ["Khuyến mãi", "/manager/menu/promotion"],
      ["Công thức", "/manager/recipe"],
      ["Đơn hàng", "/manager/order"],
      ["Bếp", "/staff/kitchen"],
      ["Phiên bàn", "/staff/seating"],
      ["Công việc", "/staff/service-task"],
      ["Bàn", "/manager/table"],
      ["Đặt bàn", "/manager/customer/reservation"],
      ["Nhân sự", "/manager/staff"],
      ["Ca làm", "/manager/staff/schedules"],
      ["Chấm công", "/manager/staff/attendance"],
      ["Khách hàng thân thiết", "/manager/customer/loyalty"],
      ["Nội dung", "/manager/content"],
    ].map(([title, url]) => ({ title, url })),
  },
  {
    title: "Kho & cung ứng",
    url: "/warehouse",
    icon: Warehouse,
    items: [
      ["Tồn kho", "/warehouse/inventory/balance"],
      ["Nguyên liệu", "/warehouse/inventory/ingredient"],
      ["Nhập kho", "/warehouse/inventory/receipt"],
      ["Xuất kho", "/warehouse/inventory/issue"],
      ["Chuyển kho", "/warehouse/inventory/transfer"],
      ["Nhà cung cấp", "/warehouse/supplier"],
      ["Đơn mua hàng", "/warehouse/supplier/order/history"],
    ].map(([title, url]) => ({ title, url })),
  },
  {
    title: "Phục vụ",
    url: "/staff",
    icon: ChefHat,
    items: [
      ["POS", "/staff/pos"],
      ["Đơn hàng", "/staff/order"],
      ["Bàn", "/staff/table"],
      ["Đặt bàn", "/staff/reservation"],
      ["Lịch làm", "/staff/schedule"],
    ].map(([title, url]) => ({ title, url })),
  },
  {
    title: "Quản trị",
    url: "/administrator",
    icon: Building2,
    items: [
      ["Đơn vị", "/administrator/organization"],
      ["Hồ sơ kinh doanh", "/administrator/commerce/merchant"],
      ["Dịch vụ liên kết", "/administrator/service/notification"],
      ["Chi nhánh", "/administrator/restaurant"],
      ["Thành viên", "/administrator/organization/membership"],
      ["Báo cáo", "/manager/analytics"],
      ["Nội dung", "/manager/content"],
    ].map(([title, url]) => ({ title, url })),
  },
  {
    title: "Tài khoản",
    url: "/customer",
    icon: Users,
    items: [
      ["Đơn của tôi", "/customer/order"],
      ["Điểm của tôi", "/customer/loyalty"],
      ["Đặt bàn của tôi", "/customer/reservation"],
      ["Yêu thích", "/favorite"],
      ["Thông báo", "/notification"],
      ["Hồ sơ", "/profile"],
      ["Cài đặt", "/setting"],
    ].map(([title, url]) => ({ title, url })),
  },
];

const sectionNavigation = {
  manager: [sections[0]],
  warehouse: [sections[1]],
  staff: [sections[2]],
  administrator: [sections[3]],
  customer: [sections[4]],
  account: [sections[4]],
  setting: [sections[4]],
  supplier: [
    {
      title: "Cung ứng",
      url: "/supplier",
      icon: Warehouse,
      items: [
        ["Tổng quan", "/supplier"],
        ["Đơn mua hàng", "/supplier/order"],
        ["Nguyên liệu", "/supplier/inventory/ingredient"],
        ["Nhà cung cấp", "/supplier/supplier"],
        ["Tổ chức", "/supplier/organization"],
      ].map(([title, url]) => ({ title, url })),
    },
  ],
  employee: [
    {
      title: "Phục vụ",
      url: "/employee",
      icon: ChefHat,
      items: [
        ["Tổng quan", "/employee"],
        ["Đơn hàng", "/employee/order"],
        ["Đặt món", "/employee/order/new"],
        ["Bàn", "/employee/table"],
      ].map(([title, url]) => ({ title, url })),
    },
  ],
  message: [
    {
      title: "Tin nhắn",
      url: "/message",
      icon: MessageCircle,
      items: [
        { title: "Hỗ trợ qua GorCer", url: "/message" },
        { title: "Tài khoản", url: "/account" },
      ],
    },
  ],
};
export function RestaurantDashboardLayout({
  children,
  section,
}: {
  children: ReactNode;
  section: keyof typeof sectionNavigation;
}) {
  const auth = useAuth();
  const user = {
    name: auth.account?.name ?? "",
    email: auth.account?.email ?? "",
    avatar: auth.account?.image ?? "",
  };
  return (
    <SidebarProvider defaultOpen>
      <AppSidebar
        auth={auth}
        data={{
          brand: { name: appGlobal.name, logo: "/logo/restaurant.svg" },
          user,
          navMain: sectionNavigation[section],
          navSecondary: [
            {
              title: "Tổ chức & chi nhánh",
              url: "/administrator/organization",
              icon: Building2,
            },
            {
              title: "Kinh doanh",
              url: "/administrator/commerce/merchant",
              icon: Store,
            },
            {
              title: "Dịch vụ",
              url: "/administrator/service/notification",
              icon: MessageCircle,
            },
          ],
          navDropdown: [],
          navSignal: [],
          projects: [],
        }}
      />
      <SidebarInset className="min-w-0">
        <Header
          mode="dashboard"
          nav={{ main: [], secondary: [] }}
          auth={auth}
          user={user}
          left={<SidebarTrigger />}
          right={
            <Button
              variant="ghost"
              nativeButton={false}
              render={<Link href="/menu" />}
            >
              Xem thực đơn
            </Button>
          }
        />
        <main className="container mx-auto flex min-w-0 flex-1 flex-col gap-6 p-4 sm:p-6">
          {children}
        </main>
        <RestaurantCopyright />
      </SidebarInset>
    </SidebarProvider>
  );
}
