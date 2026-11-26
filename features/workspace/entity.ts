export interface FieldDefinition {
  name: string;
  label: string;
  kind?:
    | "text"
    | "number"
    | "boolean"
    | "textarea"
    | "datetime"
    | "date"
    | "choice"
    | "reference"
    | "array"
    | "object";
  required?: boolean;
  nullable?: boolean;
  initial?: unknown;
  options?: string[];
  reference?: string;
  fields?: FieldDefinition[];
}
export interface EntityDefinition {
  title: string;
  source: "commerce" | "hospitality" | "operation";
  resource: string;
  fields: FieldDefinition[];
  editable?: boolean;
  create?: boolean;
}
const f = (
  name: string,
  label: string,
  kind: FieldDefinition["kind"] = "text",
  extra: Partial<FieldDefinition> = {},
): FieldDefinition => ({ name, label, kind, ...extra });
const name = f("name", "Tên", undefined, { required: true }),
  title = f("title", "Tên", undefined, { required: true }),
  description = f("description", "Mô tả", "textarea", { initial: "" }),
  status = (options: string[]) =>
    f("status", "Trạng thái", "choice", { options, initial: options[0] });
const ref = (
  name: string,
  label: string,
  reference: string,
  nullable = false,
) => f(name, label, "reference", { reference, required: !nullable, nullable });
export const entities: Record<string, EntityDefinition> = {
  attribute: {
    title: "Thuộc tính SKU",
    source: "commerce",
    resource: "attribute",
    create: true,
    fields: [
      name,
      f("code", "Mã (dùng unit cho đơn vị nhập kho)", undefined, {
        required: true,
      }),
      f("kind", "Kiểu", "choice", {
        options: ["text", "number", "boolean"],
        initial: "text",
      }),
    ],
  },
  supplier: {
    title: "Nhà cung cấp",
    source: "commerce",
    resource: "supplier",
    create: true,
    editable: true,
    fields: [
      name,
      f("contact", "Người liên hệ"),
      f("email", "Email", undefined, { nullable: true }),
      f("phone", "Điện thoại", undefined, { nullable: true }),
      f("address", "Địa chỉ", "textarea", { initial: "" }),
      f("active", "Hoạt động", "boolean", { initial: true }),
    ],
  },
  purchase: {
    title: "Đơn mua hàng",
    source: "commerce",
    resource: "purchase",
    create: true,
    fields: [
      ref("supplierId", "Nhà cung cấp", "supplier"),
      ref("warehouseId", "Kho nhận", "warehouse"),
      f("note", "Ghi chú", "textarea", { initial: "" }),
      f("items", "Dòng hàng", "array", {
        fields: [
          ref("variantId", "SKU", "variant"),
          f("quantity", "Số lượng", "number", { initial: 1 }),
          f("unitCostMinor", "Đơn giá nhập (minor)", "number", { initial: 0 }),
        ],
      }),
    ],
  },
  transfer: {
    title: "Chuyển kho",
    source: "commerce",
    resource: "inventory/movement",
    create: true,
    fields: [
      ref("fromWarehouseId", "Kho xuất", "warehouse"),
      ref("toWarehouseId", "Kho nhận", "warehouse"),
      ref("variantId", "SKU", "variant"),
      f("quantity", "Số lượng", "number", { initial: 1 }),
      f("reason", "Lý do", "textarea", { required: true }),
    ],
  },
  merchant: {
    title: "Đơn vị kinh doanh",
    source: "commerce",
    resource: "merchant",
    create: true,
    editable: true,
    fields: [
      name,
      f("currency", "Tiền tệ", "choice", {
        options: ["VND", "USD", "SGD"],
        initial: "VND",
      }),
      f("businessKind", "Loại hình", "choice", {
        options: ["restaurant", "retail"],
        initial: "restaurant",
      }),
    ],
  },
  store: {
    title: "Chi nhánh",
    source: "commerce",
    resource: "store",
    create: true,
    editable: true,
    fields: [
      name,
      f("code", "Mã chi nhánh", undefined, { required: true }),
      f("deliveryFeeMinor", "Phí giao hàng (đơn vị nhỏ nhất)", "number", {
        initial: 0,
      }),
      f("address", "Địa chỉ", "object", {
        fields: [
          f("line1", "Địa chỉ"),
          f("city", "Thành phố"),
          f("country", "Quốc gia"),
        ],
      }),
    ],
  },
  member: {
    title: "Thành viên & quyền",
    source: "commerce",
    resource: "member",
    create: true,
    editable: true,
    fields: [
      f("userId", "ID người dùng Commerce", undefined, { required: true }),
      f("role", "Vai trò", "choice", {
        options: [
          "admin",
          "catalog",
          "inventory",
          "fulfillment",
          "finance",
          "support",
          "viewer",
        ],
        initial: "viewer",
      }),
    ],
  },
  category: {
    title: "Danh mục",
    source: "commerce",
    resource: "category",
    create: true,
    editable: true,
    fields: [
      name,
      f("slug", "Slug", undefined, { required: true }),
      ref("parentId", "Danh mục cha", "category", true),
    ],
  },
  product: {
    title: "Món & sản phẩm",
    source: "commerce",
    resource: "product",
    create: true,
    editable: true,
    fields: [
      ref("categoryId", "Danh mục", "category", true),
      title,
      description,
      f("kind", "Loại", "choice", {
        options: ["physical", "service", "digital"],
        initial: "physical",
      }),
    ],
  },
  variant: {
    title: "SKU & giá",
    source: "commerce",
    resource: "variant",
    create: true,
    editable: true,
    fields: [
      ref("productId", "Sản phẩm", "product"),
      f("sku", "SKU", undefined, { required: true }),
      title,
      f("priceMinor", "Giá (đơn vị nhỏ nhất)", "number", {
        required: true,
        initial: 0,
      }),
      f("stockManaged", "Quản lý tồn", "boolean", { initial: true }),
      f("attributes", "Thuộc tính", "object", {
        fields: [f("unit", "Đơn vị nhập hàng (kg, g, l, phần…)")],
      }),
    ],
  },
  warehouse: {
    title: "Kho",
    source: "commerce",
    resource: "warehouse",
    create: true,
    fields: [name],
  },
  inventory: {
    title: "Tồn kho",
    source: "commerce",
    resource: "inventory",
    fields: [],
  },
  movement: {
    title: "Biến động kho",
    source: "commerce",
    resource: "inventory/movement",
    create: true,
    fields: [
      ref("warehouseId", "Kho", "warehouse"),
      ref("variantId", "SKU", "variant"),
      f("quantity", "Số lượng (+ nhập / − xuất)", "number", { required: true }),
      f("reason", "Lý do", undefined, { required: true }),
    ],
  },
  promotion: {
    title: "Khuyến mãi",
    source: "commerce",
    resource: "promotion",
    create: true,
    editable: true,
    fields: [
      name,
      f("code", "Mã voucher", undefined, { nullable: true }),
      f("kind", "Kiểu", "choice", {
        options: ["fixed", "percent"],
        initial: "fixed",
      }),
      f("amount", "Giảm (minor hoặc basis points)", "number", {
        required: true,
      }),
      f("startsAt", "Bắt đầu", "datetime", { required: true }),
      f("endsAt", "Kết thúc", "datetime", { required: true }),
      f("minSubtotalMinor", "Đơn tối thiểu", "number", { initial: 0 }),
      f("maxDiscountMinor", "Giảm tối đa", "number", { nullable: true }),
      f("limit", "Giới hạn lượt dùng", "number", { nullable: true }),
      f("perCustomerLimit", "Mỗi khách", "number", { initial: 1 }),
    ],
  },
  tax: {
    title: "Thuế",
    source: "commerce",
    resource: "tax",
    create: true,
    editable: true,
    fields: [
      name,
      f("country", "Mã quốc gia", undefined, { initial: "VN" }),
      f("basisPoints", "Thuế suất (basis points)", "number", { initial: 0 }),
      f("inclusive", "Đã gồm trong giá", "boolean", { initial: false }),
      f("active", "Kích hoạt", "boolean", { initial: true }),
    ],
  },
  order: {
    title: "Đơn hàng",
    source: "commerce",
    resource: "order",
    fields: [],
  },
  customer: {
    title: "Khách hàng",
    source: "commerce",
    resource: "customer",
    fields: [],
  },
  fulfillment: {
    title: "Giao hàng",
    source: "commerce",
    resource: "fulfillment",
    fields: [],
  },
  return: {
    title: "Đổi trả",
    source: "commerce",
    resource: "return",
    fields: [],
  },
  table: {
    title: "Bàn",
    source: "operation",
    resource: "table",
    create: true,
    editable: true,
    fields: [
      name,
      f("seats", "Số chỗ", "number", { initial: 4, required: true }),
    ],
  },
  reservation: {
    title: "Đặt bàn",
    source: "operation",
    resource: "reservation",
    create: true,
    fields: [
      ref("tableId", "Bàn", "table"),
      f("startsAt", "Bắt đầu", "datetime", { required: true }),
      f("endsAt", "Kết thúc", "datetime", { required: true }),
      f("guests", "Số khách", "number", { initial: 2 }),
    ],
  },
  kitchen: {
    title: "Bếp",
    source: "operation",
    resource: "kitchen",
    create: true,
    fields: [
      f("commerceOrderId", "Mã đơn đã thanh toán", undefined, {
        required: true,
      }),
      ref("tableId", "Bàn", "table", true),
    ],
  },
  recipe: {
    title: "Công thức",
    source: "hospitality",
    resource: "recipe",
    create: true,
    editable: true,
    fields: [
      name,
      ref("dishVariantId", "Món (SKU)", "variant"),
      f("servings", "Khẩu phần", "number", { initial: 1 }),
      f("cookMinutes", "Nấu (phút)", "number", { nullable: true }),
      f("prepMinutes", "Sơ chế (phút)", "number", { nullable: true }),
      f("description", "Mô tả", "textarea", { nullable: true }),
      f("instructions", "Các bước chế biến", "textarea", { nullable: true }),
      f("active", "Sử dụng", "boolean", { initial: false }),
      f("ingredients", "Nguyên liệu", "array", {
        fields: [
          ref("ingredientVariantId", "Nguyên liệu (SKU)", "variant"),
          f("quantity", "Định lượng", "number", { initial: 1 }),
          f("unit", "Đơn vị", undefined, { required: true }),
          f("notes", "Ghi chú", "textarea", { nullable: true }),
        ],
      }),
    ],
  },
  schedule: {
    title: "Lịch làm",
    source: "hospitality",
    resource: "schedule",
    create: true,
    editable: true,
    fields: [
      ref("memberUserId", "Nhân viên", "member"),
      f("startsAt", "Bắt đầu", "datetime", { required: true }),
      f("endsAt", "Kết thúc", "datetime", { required: true }),
      status(["scheduled", "confirmed", "completed", "cancelled"]),
      f("notes", "Ghi chú", "textarea", { nullable: true }),
    ],
  },
  attendance: {
    title: "Chấm công",
    source: "hospitality",
    resource: "attendance",
    create: true,
    editable: true,
    fields: [
      ref("memberUserId", "Nhân viên", "member"),
      ref("scheduleId", "Ca làm", "schedule", true),
      f("workDate", "Ngày làm", "date", { required: true }),
      f("checkedInAt", "Vào ca", "datetime", { nullable: true }),
      f("checkedOutAt", "Ra ca", "datetime", { nullable: true }),
      f("breakMinutes", "Nghỉ (phút)", "number", { initial: 0 }),
      f("notes", "Ghi chú", "textarea", { nullable: true }),
    ],
  },
  seating: {
    title: "Phiên bàn",
    source: "hospitality",
    resource: "seating",
    create: true,
    fields: [ref("tableId", "Bàn", "table")],
  },
  task: {
    title: "Công việc phục vụ",
    source: "hospitality",
    resource: "task",
    create: true,
    editable: true,
    fields: [
      title,
      description,
      ref("assigneeId", "Phụ trách", "member", true),
      f("dueAt", "Hạn xử lý", "datetime", { nullable: true }),
      status(["open", "in_progress", "done", "cancelled"]),
    ],
  },
  menu: {
    title: "Bộ thực đơn",
    source: "hospitality",
    resource: "menu",
    create: true,
    editable: true,
    fields: [
      name,
      description,
      f("startsAt", "Từ", "datetime", { nullable: true }),
      f("endsAt", "Đến", "datetime", { nullable: true }),
      f("active", "Xuất bản", "boolean", { initial: false }),
      f("productIds", "Sản phẩm", "array", {
        fields: [ref("value", "Sản phẩm", "product")],
      }),
    ],
  },
  content: {
    title: "Bài viết & thông tin",
    source: "hospitality",
    resource: "content",
    create: true,
    editable: true,
    fields: [
      title,
      f("body", "Nội dung", "textarea", { required: true }),
      f("kind", "Loại", "choice", {
        options: ["article", "announcement", "contact", "policy"],
        initial: "article",
      }),
      f("published", "Xuất bản", "boolean", { initial: false }),
    ],
  },
};
export function entityListUrl(key: string, m: string) {
  const e = entities[key]!;
  if (e.source === "hospitality") return "/restaurant/workspace/" + e.resource;
  if (e.source === "operation")
    return "/restaurant/operation/" + e.resource + "/page";
  if (key === "merchant") return "/commerce/merchant";
  if (key === "member") return "/restaurant/staff-directory";
  if (["supplier", "purchase"].includes(key))
    return "/commerce/merchant/" + m + "/procurement/" + key;
  if (["order", "customer", "fulfillment", "return"].includes(key))
    return "/commerce/studio/" + key;
  if (
    ["member", "attribute", "inventory", "movement", "transfer"].includes(key)
  )
    return "/commerce/merchant/" + m + "/" + e.resource;
  return "/commerce/merchant/" + m + "/workbench/" + e.resource;
}

