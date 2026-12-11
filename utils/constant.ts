import {
  LayoutDashboard,
  Bolt,
  Store,
  ChefHat,
  Users,
  Warehouse,
  Building2,
  Info,
  Shield,
  MessageCircle,
} from "@gorth-com/primitive/cores/lucide";
import { authNavigation, secondary, serviceSettingsNavigation, tertiary } from "@/utils/settings-navigation";
export const appGlobal = { name: "Gorth Restaurant" }

export const footerNavigation = [
  { title: "Nhà hàng", url: "#", icon: Store, items: [
    { title: "Thực đơn", url: "/menu" },
    { title: "Nhà hàng", url: "/restaurant" },
    { title: "Đặt bàn", url: "/booking" },
  ] },
  { title: "Thông tin", url: "#", icon: Info, items: [
    { title: "Giới thiệu", url: "/about" },
    { title: "Bài viết", url: "/blog" },
    { title: "Liên hệ", url: "/contact" },
  ] },
  { title: "Pháp lý", url: "#", icon: Shield, items: [
    { title: "Điều khoản", url: "/term" },
    { title: "Quyền riêng tư", url: "/privacy" },
  ] },
];

export const storefrontPublicPrefixes = [
  "/",
  "/search",
  "/review",
  "/product",
  "/category",
  "/store",
  "/menu",
  "/restaurant",
  "/booking",
  "/blog",
  "/gallery",
  "/about",
  "/contact",
  "/privacy",
  "/term",
  "/landing",
  "/sign-in",
  "/sign-up",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
  "/code-error",
  "/search",
] as const

export const publicPrefixes = [...storefrontPublicPrefixes] as const

export const dashboardSidebar = {
  brand: { name: appGlobal.name, logo: "/logo/restaurant.svg" },
  navSecondary: secondary,
  navDropdown: tertiary,
  navSignal: authNavigation,
  projects: [],
};

export const roleSidebars = {
  user: { ...dashboardSidebar, navMain: [{ title: "Dashboard", url: "/user", icon: LayoutDashboard }] },
  vice: { ...dashboardSidebar, navMain: [{ title: "Dashboard", url: "/vice", icon: LayoutDashboard }] },
};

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
    url: "/admin",
    icon: Building2,
    items: [
      ["Nguồn HTTPS", "/admin/external-origin"],
      ["Người dùng", "/admin/user"],
      ["Đơn vị", "/admin/organization"],
      ["Hồ sơ kinh doanh", "/admin/commerce/merchant"],
      ["Quản trị dịch vụ", "/admin/service"],
      ["Chi nhánh", "/admin/restaurant"],
      ["Thành viên", "/admin/organization/membership"],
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
      ["Cài đặt", "/settings"],
    ].map(([title, url]) => ({ title, url })),
  },
];

export const sectionNavigation = {
  manager: [sections[0]],
  warehouse: [sections[1]],
  staff: [sections[2]],
  admin: [sections[3]],
  customer: [sections[4]],
  account: [sections[4]],
  settings: [{ title: "General", url: "/settings", icon: Bolt }, ...serviceSettingsNavigation],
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

export const restaurantDashboardSecondary = [
  ...secondary,
  { title: "Tổng quan nhà hàng", url: "/restaurant-dashboard", icon: Store },
  { title: "Tổ chức & chi nhánh", url: "/admin/organization", icon: Building2 },
  { title: "Kinh doanh", url: "/admin/commerce/merchant", icon: Store },
  { title: "Dịch vụ", url: "/admin/service", icon: MessageCircle },
];
