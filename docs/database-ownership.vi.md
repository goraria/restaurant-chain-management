# Restaurant: database ownership và nền fullstack

Ngày: 30/10/2026. Đã đọc DATABASE_URL qua environment module, áp migration và chạy Vitest trực tiếp trên Neon. Không đưa URL database hoặc secret vào tài liệu/log.

## Database được tạo lại

22 bảng active trong public (cập nhật sau lượt chuyển UI/API ra root):

| Nhóm | Bảng | Ý nghĩa |
| --- | --- | --- |
| Identity/session (9) | user, account, session, verification, legacy_session, legacy_verification, proof, revocation, rate_limit | User đồng bộ theo subject SSO; hạ tầng phiên ứng dụng, không tạo hệ đăng nhập riêng |
| Floor/kitchen (4) | dining_table, table_reservation, kitchen_ticket, kitchen_event | Sơ đồ bàn, đặt bàn và tiến trình bếp |
| Recipe (2) | recipe, recipe_ingredient | Phiên bản công thức, định lượng nguyên liệu; tham chiếu variant Commerce |
| Staff (2) | staff_schedule, staff_attendance | Ca làm/chấm công; tham chiếu membership Commerce, không sao chép role |
| Seating (2) | dining_session, dining_order | Phiên bàn và liên kết order Commerce, không lưu lại tiền/trạng thái payment |
| Trải nghiệm nhà hàng (3) | menu_collection, restaurant_content, service_task | Lịch thực đơn theo ID Commerce, CMS và công việc phục vụ |

Cloud Restaurant ban đầu trống. Sau migration và cleanup test, vẫn không có user hoặc fixture bàn/công thức/ca làm được để lại.

## Ranh giới 8 service

| Chủ sở hữu | Dữ liệu không tạo lại trong Restaurant |
| --- | --- |
| Commerce | Merchant, store/branch, member/role, customer/address, product/ingredient SKU/variant/category, cart/order/return, stock/reserve/movement, fulfillment, pricing/tax/promotion |
| Payment | Payment, provider transaction/webhook, refund |
| Billing | Plan/subscription/invoice/usage/entitlement |
| Media | File/upload/asset/variant/job/storage |
| Resource | Comment/reaction/report/follow/review và quyền tương tác |
| Notify | Notification/preference/delivery endpoint |
| Discovery | Search index/recommendation/event |
| Insight | Audit/analytics/moderation/risk |

Ingredient của recipe chỉ là variant ID và lượng cần dùng cho công thức, không phải bảng nguyên liệu catalog hoặc bảng tồn. dining_order chỉ liên kết order bên Commerce. Staff không giữ bản sao role nhà hàng/merchant trong ứng dụng.

Legacy được giữ nguyên. Migration dùng transaction/advisory lock, giữ whitelist 22 bảng active, đưa bảng public cũ ngoài whitelist vào legacy_restaurant nếu gặp; không xóa hàng. Thêm bảng mới trong tương lai phải cập nhật whitelist và migration tương ứng.

## API đã hoạt động

Đường gốc: `/restaurant/operation`.

| Endpoint | Chính sách |
| --- | --- |
| GET/POST /table | Xác minh Commerce merchant/store; owner/admin quản lý cấu hình |
| GET/POST /reservation | Xác minh staff đủ quyền; khoá bàn khi đặt, từ chối overlap ngay cả khi hai request đồng thời |
| GET/POST /kitchen | Xác minh order thuộc merchant/store, đã trả tiền và đủ trạng thái để bếp nhận |
| PATCH /kitchen/:id | Version check và chuyển trạng thái hợp lệ; kiểm tra lại order/refund trước khi tiến hành |

Ticket cùng order replay trả bản ghi cũ; yêu cầu đổi table binding của order cũ bị từ chối. Manager quyền merchant được lấy từ Commerce với delegated bearer, không dựa vào role do browser khai báo.

Các adapter catalog/cart/checkout/seller/admin dùng Commerce, không truy vấn bản sao local. Fullstack có cùng route/controller/service/schema/environment structure và nền native app-session như Marketplace, cùng gateway trực tiếp tới 8 service.

## Cập nhật UI/API fullstack

- Root đã có 196 route trang gốc và các trang vận hành bổ sung, dùng Primitive, Axios/TanStack Query và Drizzle. Không dùng Redux/Prisma hoặc copy các component UI của legacy.
- Recipe, định lượng, ca làm, chấm công, phiên bàn, CMS và lịch thực đơn đã có API/UI; Procurement/Loyalty dùng Commerce. Chi tiết đạt/chưa đạt và cấu hình trong [báo cáo migration](./restaurant-fullstack-migration.vi.md).
- Chưa có luồng tự động tiêu hao nguyên liệu theo recipe khi bếp chế biến; stock vẫn do Commerce quản lý.
- Chưa nghiệm thu browser end-to-end với nhiều nhân viên/chi nhánh hoặc production SSO.

Không dùng việc tạo đủ bảng để kết luận các hành trình trên đã hoàn tất.

## Cấu hình

```dotenv
NEXT_PUBLIC_APP_URL=http://localhost:3036
NEXT_PUBLIC_AUTH_URL=https://gorth-auth.vercel.app
NEXT_OAUTH_CLIENT_ID=gorth-restaurant-chain-management-system
NEXT_OAUTH_COMMERCE_AUDIENCE=http://localhost:5059
NEXT_SESSION_SECRET=<server-only-random-secret>
DATABASE_URL=<private-neon-url>
```

Các audience của 7 service còn lại có trong .env.example. Next đọc .env.local, không đọc .env.example. Không copy secret vào ví dụ.

Trong registry SSO, cần client ID đúng như trên, callback `http://localhost:3036/auth/callback/gorth`, audience ứng dụng và Commerce cùng các scope restaurant:read/restaurant:write. Source SSO nằm ngoài phạm vi nên không được sửa trong nhiệm vụ này.

Payment dùng confidential client hiện có để đồng bộ order/payment qua scope commerce:payment:sync. Không tạo thêm worker secret. Các AWS storage env thuộc backend app vẫn do app sở hữu nếu bật upload; không cài AWS SDK vào Restaurant.

## Lệnh và kiểm thử

```sh
pnpm db:migrate-domain
pnpm exec tsc --noEmit
pnpm test
pnpm test:cloud
pnpm exec next build --webpack
```

- 293 Vitest cục bộ: session/auth contract, schema ownership, 196 route render, group/URL parity, legacy integrity và machine storage credentials.
- 32 Vitest trên Neon: operations/hospitality, quyền staff, recipe/cost, shift privacy, CMS/menu, version, booking và seating.
- TypeScript, targeted ESLint và Next production build đã qua.
- Neon dùng thật; boundary Commerce/SSO trong integration test được giả lập. Chưa phải nghiệm thu liên thông production.

Migration ở database/migrations, runner ở scripts/migrate-domain.mjs. Drizzle chỉ quản lý schema public; không kéo schema của 8 service về ứng dụng.

Phần F03/F04 dùng chung với Marketplace/Payment/Commerce. Báo cáo đầy đủ nằm tại online-marketplace-solution/docs/commerce-normalization.vi.md.

