# Restaurant — chuyển sang Next.js + Hono fullstack

> OAuth update — 2026-11-13: all confidential SSO token exchanges use fixed `client_secret_basic` in code; there is no auth-method environment selector. Business APIs keep `Bearer` tokens. Public PKCE clients keep `none`. A registered Post client needs a native Basic replacement and coordinated ID/secret/binding cutover.

Ngày kiểm chứng: 30/10/2026.

## Kết quả và giới hạn nghiệm thu

Ứng dụng chạy từ root, dùng Next.js 16, Hono, Drizzle và Primitive đang được cài. Có đủ **196 đường dẫn trang gốc** được đối chiếu trong `features/navigation/manifest.ts`, cộng các trang vận hành bổ sung. Tất cả 196 trang đã qua kiểm thử render với Primitive, QueryClientProvider và ProgressProvider.

Đây là chuyển giao diện sang các module nghiệp vụ dùng chung, không sao chép nguyên template. **196 route render thành công không đồng nghĩa mọi hành vi của legacy đã được nghiệm thu trên trình duyệt.** Các trang phân tích mẫu được thay bằng dữ liệu đơn hàng/ca làm/tồn kho hiện có; không dùng số liệu ngẫu nhiên để thay thế báo cáo còn thiếu.

Chỉ sửa Restaurant, Commerce và bổ sung hai route review Resource. Không chỉnh sửa ứng dụng khác, SSO, package dùng chung, dependencies đã cài hoặc lockfile. Không sửa luồng đăng nhập native của Restaurant.

Legacy client/server giữ nguyên: 666 file nguồn TS/TSX/CSS/Prisma, SHA256 của đường dẫn và nội dung đã sắp xếp:

`e0a3a1747b4c2216412cbcd966d4700677c0ea928962f58058ae26fccd895b60`

## Giao diện và hành trình

| Nhóm | Triển khai tại root | Luồng dữ liệu |
| --- | --- | --- |
| Công khai | Home, danh sách/chi tiết chi nhánh, thực đơn, danh mục, tìm món, bộ thực đơn theo lịch, gallery, nội dung liên hệ/chính sách/bài viết | Commerce public storefront lọc business=restaurant; CMS và lịch thực đơn do Restaurant quản lý |
| Khách hàng | Giỏ, địa chỉ, quote/checkout, đơn/chi tiết/hủy, thanh toán, yêu cầu đổi trả, đặt bàn và lịch sử cá nhân | Commerce sở hữu giá/đơn/tồn; Payment sở hữu giao dịch; đặt bàn thuộc Restaurant |
| Quầy/POS | Chọn món → giỏ → thanh toán → gắn order vào phiên bàn → tạo ticket bếp | Phiên bản đầu dùng **trả trước**; không có nút tự đánh dấu đã trả tiền |
| Thực đơn | Product, SKU/giá, danh mục, thuộc tính SKU, ảnh Media, nháp/xuất bản, lịch thực đơn, voucher/thuế | Product/variant/category/attribute/pricing thuộc Commerce; menu collection chỉ giữ ID tham chiếu |
| Kho/cung ứng | Kho, số dư, điều chỉnh, chuyển kho, nhà cung cấp, purchase order và nhận hàng | Transaction, movement bất biến và idempotency tại Commerce |
| Bàn/bếp | Cấu hình bàn, availability, đặt bàn/overlap, trạng thái reservation, phiên bàn, gắn đơn, đóng bàn, tiến trình kitchen | Restaurant; kiểm tra quyền và trạng thái order từ Commerce |
| Nhân sự | Membership/role, ca làm, chấm công, công việc phục vụ, báo cáo hiệu suất | Role thuộc Commerce; Restaurant chỉ lưu dữ liệu ca/chấm công/công việc |
| Công thức | Định lượng nguyên liệu, số khẩu phần, thời gian sơ chế/nấu, giá vốn theo lần nhập đã nhận | Variant và unit/cost thuộc Commerce; không tự đoán đổi kg/g/l |
| Loyalty | Cấu hình chương trình, điểm cá nhân, redeem chống lặp, trao/hủy quà | Commerce tính điểm từ đơn đã capture trừ refund; không cho browser gửi điểm |
| Tài khoản/nền tảng | Account/profile qua SSO, Notify/preference, Payment history, Billing subscription, Resource bookmark/review, Discovery search, Insight audit | Gateway trực tiếp đến service sở hữu dữ liệu |
| Hỗ trợ/tin nhắn | Deep link tới GorCer | Cấu hình NEXT_PUBLIC_CHAT_URL; không tạo hệ chat thứ hai trong Restaurant |

Layout tại `layouts/`, provider tại `providers/`. Không tạo `components/ui`, `custom`, `io`, `dashboard`. Header/sidebar/DataTable/dialog/select/checkbox dùng Primitive Base UI. Không import Redux hoặc Prisma trong source root. UI gọi same-origin qua caller Axios và TanStack Query; server gọi service qua fetcher.

Các trang được chia theo route group của legacy: `(auth)`, `(customer)`, `(shared)`, `(dashboard)`, `(protected)`, `(staff)`, `(misc)`, `(test)`. Không còn dồn vào `(pages)` hoặc dùng regex URL để chọn shell trong root layout. Mỗi khu dashboard có layout và menu riêng; payment dùng navbar/footer, message có sidebar riêng, auth/misc có bố cục riêng. Root chỉ giữ các provider chung, không bọc shell lên API. Bộ kiểm tra route giữ nguyên 209 URL trang của thời điểm trước khi chia nhóm.

Các route cũ dùng chung WorkspaceConsole theo entity/mode. Trang thiếu bản ghi hoặc bị từ chối quyền không được biến thành form tạo mới. Chuyển merchant/branch làm mới trạng thái đã chọn; query key chứa tài khoản và tham số.

## Quyền và tính nhất quán

- Quyền lấy từ membership Commerce, không tin role/merchant do browser tự khai báo. Merchant suspended bị từ chối.
- Viewer không được sửa recipe, shift, attendance hoặc xóa dữ liệu. Nhân viên chỉ đọc shift/attendance của mình; task được lọc theo người được giao hoặc chưa giao.
- Đặt bàn lấy user từ app session; kiểm tra branch đang công khai, capacity, thời gian và overlap trong transaction khóa bàn.
- Mutation có version trả 409 khi sửa dữ liệu cũ. Lịch ca trùng được serialize bằng advisory lock.
- Điều chỉnh/chuyển/nhận kho dùng command idempotency. Nhận purchase hai lần không cộng tồn hai lần; chuyển kho không vượt available sau reserve.
- Payment intent chỉ gửi reference order/provider. **Không gửi amount/currency làm nguồn sự thật**. Refund dùng return ID được Commerce đối chiếu, không nhận số tiền tùy ý từ UI.
- Loyalty redeem không nhận customer ID/points từ browser. Refund có thể làm balance âm nếu quà đã trao; lần tích sau bù phần đó. Không sửa tỷ lệ tích điểm sau khi đã có thanh toán.
- Gắn ảnh vào product phải xác minh tại Media: owner=me, đúng restaurant-product/resourceId, image, ready, public. Media lỗi thì từ chối, không bỏ qua quyền.

## Database ownership và migration

Restaurant có **22 bảng active**: 9 identity/session, 10 nghiệp vụ nhà hàng đã có và 3 bảng bổ sung `menu_collection`, `restaurant_content`, `service_task`. `staff_attendance` được bổ sung version.

Không tạo lại bảng product/customer/order/stock/payment/notification/comment/search/audit/file/subscription trong Restaurant.

Đã áp trên Neon:
- Restaurant: `20261030-fullstack-experience.sql` (runner áp cùng các migration nền).
- Commerce: `20261030-procurement.sql`, `20261030-business-scope.sql`, `20261030-loyalty.sql`.

Runner Restaurant có transaction/advisory lock và whitelist22. Bảng public cũ ngoài whitelist được **chuyển sang schema legacy_restaurant**, không xóa hàng. Khi thêm bảng nghiệp vụ cần cập nhật whitelist. Không sửa migration Commerce đã được ghi checksum.

Commerce bổ sung supplier/purchase/purchase_item và loyalty_program/loyalty_reward; đó là dữ liệu thương mại dùng chung, không đặt tại Restaurant.

## Ánh xạ API từ legacy

Không giữ các alias Express số nhiều hoặc /api. Frontend mới gọi endpoint singular dưới đây.

| Nhóm legacy/server/routes | Endpoint hiện tại / service sở hữu |
| --- | --- |
| auth, user | Native /auth và /restaurant/user/me; hồ sơ/bảo mật tập trung SSO |
| organization, restaurant | /commerce/merchant, /merchant/:id/store, /member; bàn tại /restaurant/operation/table |
| category, menu, marketplace | /restaurant/catalog/*; quản trị /commerce/merchant/:id/{product,variant,category,attribute}; /restaurant/menu-collection |
| inventory, warehouse | /commerce/merchant/:id/{warehouse,inventory}; inventory/adjust, inventory/transfer, inventory/movement |
| supply, purchase | /commerce/merchant/:id/procurement/{supplier,purchase}; POST supplier/purchase; PATCH purchase/:id |
| order, delivery | /restaurant/{cart,quote,checkout,order,address}; /commerce/order/:id/{fulfillment,return,cancel}, /commerce/{fulfillment,return}/:id |
| payment, wallet | /payment/intent, /payment/:id/query, /payment/:id/refund; provider webhook thuộc Payment |
| finance, promotion | /commerce/merchant/:id/{tax,promotion,summary,cost}; totals do Commerce tính, không CRUD order tax từ browser |
| feedback | /resource/target/restaurant/review; bookmark/reaction/report giữ API Resource |
| notification | /notification/feed, /count, /read, /archive, /preference, /endpoint |
| analytics, search | /commerce/merchant/:id/summary; /restaurant/report/{staff,recipe/:id}; /insight/*, /discovery/* |
| upload | /media/bucket, /media/upload, /media/upload/:id/complete; browser PUT URL ký sẵn |

Hai đường review Resource mới giải quyết xung đột với /resource/review/:id; những route cũ vẫn giữ nguyên.

Endpoint ứng dụng:
- /restaurant/workspace/{recipe,schedule,attendance,seating,task,menu,content}: GET list/detail, POST tạo, PUT sửa có version, DELETE có version (seating dùng close).
- /restaurant/workspace/seating/:id/order và /close.
- /restaurant/table/availability, /restaurant/booking, PATCH /restaurant/booking/:id.
- /restaurant/operation/:resource/page và /:resource/:id; các lệnh kitchen có state machine.
- /restaurant/content và /restaurant/menu-collection chỉ trả dữ liệu đã xuất bản.
- /internal/storage/credential là machine endpoint, tách khỏi user API.

Các namespace API có Next Route Handler cụ thể để không bị route trang /restaurant/[id] bắt nhầm. /payment là trang, nên API dùng catchall bắt buộc path, với /payment/feed ánh xạ upstream /payment. /notification/feed tương tự.

## Cấu hình cần có khi chạy thật

Restaurant: xem `.env.example`; Next nạp giá trị thực từ `.env.local`/deployment:
- NEXT_PUBLIC_APP_URL, NEXT_PUBLIC_AUTH_URL, NEXT_OAUTH_CLIENT_ID.
- NEXT_SESSION_SECRET, DATABASE_URL, PG_POOL_MAX.
- Audience Notify5052, Resource5053, Discovery5054, Payment5055, Billing5056, Media5057, Insight5058, Commerce5059. Khi deploy dùng origin HTTPS thực.
- NEXT_PUBLIC_CHAT_URL: địa chỉ GorCer.
- AWS_ENDPOINT_URL_S3, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_REGION, AWS_BUCKET: **chỉ backend Restaurant**.

SSO registry cần app client/callback đúng origin và quyền resource/scope tương ứng. SSO ngoài phạm vi chỉnh sửa nên chưa thay registry production.

Đối với upload:
1. Đăng ký Media bucket/storage profile application=restaurant với endpoint/region/bucket thực và credentialsUrl=https://<restaurant-origin>/internal/storage/credential.
2. Client confidential **hiện có của Media** cần grant client_credentials với resource đúng credentialsUrl, scope **storage:restaurant:credential**, TTL tối đa120s. Chỉ cấp capability này cho Media; không cấp cho app/browser client.
3. Media cấu hình NITRO_OAUTH_CLIENT_ID/SECRET/TOKEN_ENDPOINT_AUTH_METHOD hiện có. Không thêm client hay shared secret riêng cho Restaurant.
4. Endpoint Restaurant dùng Better Auth verify issuer/audience/JWKS/scope, sub=client_id, không sid, không Cookie/Origin/Sec-Fetch-Site; kiểm tra bucket đúng cấu hình. Trả private,no-store; không ghi secret vào metadata.
5. Storage CORS cho phép PUT từ origin Restaurant. Browser chỉ nhận URL ký sẵn.
6. Không có AWS credentials/provider thật trong kiểm thử; không kết luận upload production đã nghiệm thu.

## Bằng chứng kiểm thử

| Repository | Vitest cục bộ | Vitest Neon | Bằng chứng |
| --- | ---: | ---: | --- |
| Restaurant | 293 | 32 | Auth/session cũ; 196 route render; group/URL parity; legacy hash; form timezone; machine credentials; recipe/shift/attendance/menu/bookings/seating/kitchen/role/version |
| Commerce | 48 | 66 | Hồi quy48 lifecycle cũ +18 procurement/loyalty/scope/cost/pickup; transfer/purchase retry; payment/refund; media ownership adapter |
| Resource | 123 | — | Contract route cũ +2 additive review; Task/Social/Reader/Video policy regression |
| Notify | 51 | — | Suite hiện có + typecheck |
| Discovery | 50 | — | Suite hiện có + typecheck |
| Payment | 53 | — | Suite hiện có + typecheck |
| Billing | 40 | — | Suite hiện có + typecheck |
| Media | 103 | — | Suite hiện có + typecheck |
| Insight | 64 | — | Suite hiện có + typecheck |

Tổng 925 test cục bộ và98 test Neon =1023 trường hợp. Số này không phải coverage hay chứng nhận production. Các boundary SSO/Commerce trong Restaurant cloud suite là adapter giả lập; Commerce suite dùng database thật. Không gửi email/push/thu tiền thật. Lượt chia route group chỉ chạy lại suite Restaurant, TypeScript/ESLint và build; số các service/Neon giữ từ lượt nghiệp vụ trước.

TypeScript và targeted ESLint Restaurant đã qua. Next production build Restaurant và Nitro production build Commerce/Resource đã qua. Không dùng kết quả mock để tuyên bố đã chạy liên thông cả8 service/provider.

Smoke test bản production local: health200; menu/gallery/review200; cart và notification/count khi chưa đăng nhập401; manager redirect307. Machine storage endpoint trả503 đúng cơ chế fail closed vì origin HTTP development không hợp lệ cho cấu hình production; unit test cấu hình HTTPS kiểm tra request không có quyền bị từ chối và không lộ credentials. Kiểm tra read-only sau cleanup: không còn user fixture Restaurant hoặc procurement Commerce.

Lệnh:
```sh
pnpm db:migrate-domain
pnpm exec tsc --noEmit
pnpm test
pnpm test:cloud
pnpm exec next build --webpack
```

## Phần chưa thể coi là hoàn tất

- Chưa có browser E2E tương tác nhiều tài khoản/chi nhánh hay nghiệm thu production SSO, storage CORS, upload, provider sandbox và email/push thật.
- Không bê lại thao tác tài chính không an toàn của legacy: tự sửa order tax, tự mark paid, tự tạo ví tiền/PayPal không được Payment hỗ trợ. Provider nào chưa cấu hình sẽ báo lỗi, không giả thành công.
- POS hiện trả trước; chưa có thanh toán tiền mặt/đối soát ca thu ngân, trả sau tại bàn hoặc tách/gộp bill.
- Recipe tính giá vốn, chưa tự động trừ nguyên liệu theo ticket bếp; cần chốt yield/đơn vị/hoàn tác trước khi chạy tự động.
- Procurement có nhận/chuyển hàng thật, chưa có kế toán công nợ/thanh toán nhà cung cấp. Supplier dashboard hiện dùng quyền merchant; chưa phải cổng đăng nhập riêng cách ly từng đối tác.
- Staff report thay đánh giá mẫu bằng số ca/phút/công việc. Chưa có payroll/tính lương/KPI tùy biến.
- Loyalty hiện đổi quà vật lý; chưa có tier/điểm hết hạn/coupon tiền.
- Danh sách merchant/member/branch/public CMS có giới hạn tối đa100; workbench nghiệp vụ có server pagination. Chưa tuyên bố vận hành không giới hạn số chi nhánh.
- Gateway Discovery/Notify/Insight hoạt động theo API service; chưa có dispatcher tự đồng bộ mọi sự kiện nội dung nhà hàng sang cả ba hệ thống. Hạ tầng Commerce outbox/lease vẫn được giữ cho consumer.
- Giao diện dùng cùng component/layout eco nhưng chưa đối chiếu pixel với mọi màn legacy. Mở đủ URL/render không thay thế nghiệm thu workflow của các mục trên.

