# Deploy thiệp lên totnghiep.minhnghia.click

Tên miền `minhnghia.click` giữ ở Tenten. Cloudflare quản lý DNS, phục vụ thiệp bằng Workers và lưu lời chúc trong D1. Có thể đổi phần `totnghiep` thành `graduation`, `hen` hoặc tên bạn thích; không cần mua thêm domain. Đổi toàn bộ `minhnghia.click` sang tên khác cần đăng ký tên miền mới.

## 1. Mở terminal của dự án

Mở PowerShell/Terminal trong thư mục dự án hoặc chạy:

```powershell
cd C:\Users\Kien\Desktop\graduation-invitation
npm install
```

Máy hiện có Node.js/npm. Nếu chuyển sang máy khác, cài Node.js LTS trước.

## 2. Đăng nhập Cloudflare

Tạo tài khoản/đăng nhập tại https://dash.cloudflare.com/ và xác minh email. Quay lại terminal:

```powershell
npx wrangler login
```

Trình duyệt mở trang cấp quyền; kiểm tra đúng tài khoản rồi chọn Allow. Quay lại terminal khi hiện đăng nhập thành công. Không cần đưa mật khẩu hay API token vào source. Hướng dẫn này dùng Wrangler đã có trong dự án.

## 3. Tạo database online

```powershell
npx wrangler d1 create graduation-wishes
```

Nếu được hỏi chọn tài khoản, chọn tài khoản vừa đăng nhập. Nếu công cụ hỏi tự thêm binding, không thêm binding thứ hai vì dự án đã có `DB`.

Kết quả có `database_id`. Mở `wrangler.jsonc`, tìm block đã có:

```json
"d1_databases": [{
  "binding": "DB",
  "database_name": "graduation-wishes",
  "database_id": "00000000-0000-0000-0000-000000000000",
  "migrations_dir": "migrations"
}]
```

Chỉ thay chuỗi toàn số 0 bằng ID thật của database vừa tạo và lưu file. Giữ tên binding `DB`. Database ID không phải mật khẩu.

## 4. Tạo bảng lưu lời chúc

```powershell
npm run db:migrate:remote
```

Nếu hỏi xác nhận, chọn `y`. Lệnh này chạy các file SQL trong `migrations/`: tạo bảng `responses` và cột lựa chọn công khai `is_public`. Không cần tự copy SQL từng file vào Console. Chạy lại chỉ áp dụng migration chưa chạy; không xoá dữ liệu cũ. `--remote` là database thật; `--local` chỉ là dữ liệu thử trên máy.

## 5. Deploy thiệp và API

```powershell
npm run deploy
```

Nếu lần đầu Cloudflare yêu cầu tạo workers.dev subdomain, chọn một tên tài khoản bạn thích và còn trống. Cuối lệnh sẽ có URL dạng `https://graduation-invitation.<subdomain>.workers.dev` — dùng đúng URL terminal in ra.

Mở link, bấm Mở thiệp, điền tên và lời chúc, chọn tham dự hoặc chỉ gửi lời chúc, bấm gửi. Checkbox **Hiển thị tên và lời chúc của mình trên thiệp** bật cho khách mới; bỏ chọn sẽ gửi riêng. Sau khi lưu thành công, hộp thoại cảm ơn hiện lời nhắn phù hợp với câu trả lời tham dự. Đóng hộp thoại để thấy lời chúc công khai dưới form. Mở hoặc tải lại thiệp trên trình duyệt/điện thoại khác để kiểm tra dữ liệu đã lưu chung. RSVP không hiện công khai. Các lời chúc riêng đã lưu trước khi có chức năng công khai vẫn giữ riêng tư.

## 6. Thêm tên miền vào Cloudflare

Trong Cloudflare Dashboard chọn **Add a domain / Onboard a domain** (hoặc **Add a site**), nhập `minhnghia.click`, không nhập `https://` hay `totnghiep.`. Chọn gói Free nếu giao diện có lựa chọn gói và bạn chưa cần tính năng trả phí.

Cloudflare quét các bản ghi DNS. Đối chiếu với DNS đang dùng tại Tenten; giữ đủ bản ghi website/email hiện có (A, AAAA, CNAME, MX, TXT). Việc quét có thể bỏ sót bản ghi; thêm bản ghi thiếu trước khi đổi nameserver để website/email cũ tiếp tục hoạt động.

Cloudflare sẽ cấp nameserver cho zone này. Copy đúng các tên được cấp trong tài khoản, không copy nameserver từ ví dụ hoặc của người khác.

## 7. Đổi nameserver tại Tenten

1. Đăng nhập https://id.tenten.vn/.
2. Mở quản lý tên miền, tìm `minhnghia.click`, chọn phần cập nhật/thay đổi **NameServer**. Tên nút có thể thay đổi theo giao diện Tenten.
3. Nếu DNSSEC đang bật, tắt DNSSEC ở nhà đăng ký trước khi thay nameserver. Khi Cloudflare Active có thể bật lại bằng thông tin DNSSEC của Cloudflare.
4. Thay nameserver cũ bằng đúng các nameserver Cloudflare cấp ở bước 6, rồi lưu. Đây là thay nameserver ở nhà đăng ký, không phải chỉ thêm bản ghi NS trong bảng DNS cũ.
5. Quay lại Cloudflare và chọn kiểm tra nameserver. Chờ trạng thái zone thành **Active**; thời gian cập nhật phụ thuộc DNS, có thể chưa có hiệu lực ngay.

Sau khi dùng nameserver Cloudflare, sửa bản ghi DNS trong Cloudflare. Vẫn gia hạn tên miền ở Tenten như trước.

Tài liệu: [Tenten: cập nhật nameserver](https://help.tenten.vn/huong-dan-cau-hinh-nameserver-o-tenten/), [Cloudflare: chuyển nameserver và DNSSEC](https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/).

## 8. Gắn totnghiep.minhnghia.click vào Worker

Khi zone `minhnghia.click` đã Active:

1. Cloudflare → **Workers & Pages** → Worker **graduation-invitation**.
2. **Settings → Domains & Routes → Add → Custom Domain**.
3. Nhập `totnghiep.minhnghia.click`, xác nhận thêm domain.
4. Cloudflare tạo DNS và chứng chỉ HTTPS; chờ cấu hình sẵn sàng rồi mở `https://totnghiep.minhnghia.click`.

Không cần tự tạo CNAME `totnghiep` trỏ sang workers.dev. Nếu đã có bản ghi trùng đúng hostname đó, kiểm tra nó đang dùng làm gì và giải quyết xung đột trước khi thêm Custom Domain. Các bản ghi khác, ví dụ website ở `minhnghia.click`, vẫn giữ nguyên.

Nếu muốn địa chỉ chỉ là `https://minhnghia.click`, thêm domain gốc đó thay cho tên miền phụ, sau khi chắc chắn bạn muốn dùng nó cho thiệp thay website hiện có. Hướng dẫn Custom Domain: https://developers.cloudflare.com/workers/configuration/routing/custom-domains/.

## 9. Cập nhật thông tin và link chia sẻ

Mở `src/data/invitation.js`, sửa `seo.siteUrl` thành `https://totnghiep.minhnghia.click/`. Sửa tên sinh viên, trường, thời gian, địa điểm/Maps và nội dung thật; đặt `isDemo: false` khi đã thay dữ liệu mẫu. Ảnh có thể bổ sung sau vào `public/images/` rồi sửa đường dẫn trong cùng file.

Deploy lại:

```powershell
npm run deploy
```

Gửi mọi người link `https://totnghiep.minhnghia.click/`, hoặc link riêng như `https://totnghiep.minhnghia.click/?guest=Minh%20Anh`. Deploy lại không xoá database. Không chạy lệnh tạo database mới mỗi lần thay ảnh.

## 10. Xem và ẩn lời chúc trong database

Cloudflare Dashboard → **Storage & databases → D1 → graduation-wishes → Console**. Nếu menu khác, tìm sản phẩm D1 trong tài khoản. Chạy:

```sql
SELECT id, name, message, attendance, is_public, created_at
FROM responses ORDER BY created_at DESC;
```

`yes`: tham dự; `no`: không tham dự; `maybe`: chưa chắc; `wish`: chỉ gửi lời chúc. `is_public = 1`: lời chúc được hiển thị trên thiệp. Thời gian lưu UTC.

Muốn ẩn một lời chúc, copy đúng `id` trong kết quả và chạy (thay chuỗi ví dụ bằng ID thật):

```sql
UPDATE responses SET is_public = 0 WHERE id = 'id-can-an';
```

Lời chúc công khai xuất hiện ngay, chưa có bước duyệt trước. Sau khi ẩn, tải lại thiệp để thấy thay đổi. Muốn sao lưu:

```powershell
npx wrangler d1 export DB --remote --output ./wishes-backup.sql
```

## Khi gặp lỗi

- Không nhận lệnh `npm`: cài Node.js LTS và mở lại terminal.
- Không nhận `wrangler`: chạy `npm install` trong đúng thư mục dự án, dùng `npx wrangler`.
- Không tìm thấy database: kiểm tra tài khoản đăng nhập và `database_id` thật trong `wrangler.jsonc`.
- `no such table` hoặc `no such column: is_public`: chạy `npm run db:migrate:remote` rồi thử lại.
- workers.dev hoạt động nhưng domain riêng lỗi: kiểm tra zone Active và Custom Domain đã sẵn sàng ở bước 8.
- Lời chúc không công khai: kiểm tra checkbox và `is_public`; lời chúc rỗng chỉ lưu RSVP, không đưa lên danh sách.
- Deploy chỉ bằng upload `dist/` sẽ thiếu backend; dùng `npm run deploy` như hướng dẫn.
