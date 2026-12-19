# Thiệp mời tốt nghiệp hi

Website thiệp mời cá nhân, bố cục bám theo video `graduation.mp4`, ưu tiên điện thoại. Xây dựng bằng React, Vite, JavaScript, Tailwind CSS, Framer Motion, Swiper và Lucide React. API Cloudflare Worker lưu lời chúc và xác nhận tham dự vào database D1. Khách chọn hiển thị lời chúc trên thiệp hoặc gửi riêng. Hướng dẫn chi tiết cho domain Tenten: [DEPLOY-CLOUDFLARE.md](./DEPLOY-CLOUDFLARE.md).

## Chạy dự án

Yêu cầu Node.js 20.19+ hoặc Node.js 22+ và npm.

```bash
npm ci
npm run dev
```

Mở URL Vite hiển thị trong terminal, mặc định `http://127.0.0.1:5173`.

Khách bấm **Mở thiệp** một lần để phát nhạc và bắt đầu trải nghiệm. Confetti tông tím nhạt, vàng và navy rơi nhẹ trong 3 giây đầu rồi được gỡ khỏi trang; lớp trang trí không chặn thao tác chạm. Thiệp chờ 1,8 giây ở ảnh đầu, sau đó tự cuộn với tốc độ 55 px/giây; animation xuất hiện khi từng phần đi vào màn hình. Không có nút điều khiển cuộn. Khi khách chạm, tự kéo, dùng bàn phím, nhập form, chuyển sang tab khác hoặc đã đến cuối trang, tự cuộn sẽ dừng và để khách xem thủ công. Nhạc vẫn có nút bật/tắt riêng ở góc dưới bên phải. Thiết bị bật giảm chuyển động sẽ không có confetti và không tự cuộn lúc mở.

```bash
npm run build
npm run preview
```

Build xuất ra `dist/`. Các ảnh, logo, nền và nhạc đã có sẵn trong `public/`; không cần chạy Python để sử dụng website. Google Fonts được tải trực tuyến, có font hệ thống dự phòng.

## Thay thông tin của bạn

Chỉ cần sửa **`src/data/invitation.js`**:

| Nhóm                                                         | Nội dung                                                               |
| ------------------------------------------------------------ | ---------------------------------------------------------------------- |
| `student`                                                    | Họ tên, chữ ký, chữ viết tắt, chuyên ngành, niên khóa                  |
| `university`                                                 | Tên trường, tên tiếng Anh, đường dẫn logo                              |
| `event`                                                      | Ngày `YYYY-MM-DD`, giờ, địa điểm, địa chỉ và Google Maps URL           |
| `defaultGuest`                                               | Cách gọi khách khi URL không có tên                                    |
| `invitationText`, `letter`, `thankYou`                       | Lời mời, lá thư, lời cảm ơn                                            |
| `photos`                                                     | Ảnh, mô tả thay thế và chú thích cho gallery/album                     |
| `heroImage`, `groupImage`, `memoryPortrait`, `thankYouImage` | Ảnh từng khu vực                                                       |
| `music`                                                      | Đường dẫn file âm thanh và tên bản nhạc                                |
| `playback`                                                   | `speed`: tốc độ tự cuộn (px/giây); `delay`: thời gian chờ bắt đầu (ms) |
| `seo`                                                        | Tiêu đề, mô tả, ảnh chia sẻ, URL website chính thức                    |
| `isDemo`                                                     | Đặt `false` sau khi đã thay dữ liệu mẫu                                |

Thiệp đã điền thông tin **Huỳnh Khánh Ngân**, ngành **Khai thác vận tải**, niên khóa **2023–2026**, trường **UTH**, cơ sở số 2 Võ Oanh. Sự kiện diễn ra ngày **27/12/2026, 14:00–16:00** theo thông tin chủ thiệp cung cấp. Logo nền trong suốt nằm tại `public/logo/uth-transparent.png`; bản gốc được giữ tại `public/logo/uth.png`. `event.mapsUrl` mở địa điểm trên Google Maps; `event.mapsEmbedUrl` dùng bản đồ nhúng, chỉ tải khi khách bấm **Xem bản đồ tại đây**. Bộ 12 ảnh thật đã được chủ thiệp duyệt và đưa vào `public/images/khanh-ngan/`; xem danh sách tại `docs/photos.md`. `event.time` và `endTime` là giờ địa phương tại múi giờ `event.timezone` (mặc định Việt Nam); thiệp không chuyển đổi giờ theo thiết bị khách.

Vite lấy metadata từ cùng tệp dữ liệu ngay khi build. Điền `seo.siteUrl`, ví dụ `https://ten-thiep.vercel.app/`, để có canonical, `og:url` và đường dẫn ảnh Open Graph tuyệt đối. Sau khi đổi dữ liệu, chạy build/deploy lại. Ảnh chia sẻ nên là JPG/PNG/WebP công khai, khoảng 1200 × 630 px.

### Cá nhân hóa lời mời

```text
http://127.0.0.1:5173/?guest=Minh
https://ten-thiep.vercel.app/?guest=Minh%20Anh
```

Tên được lấy bằng `URLSearchParams`, giới hạn 100 ký tự và hiển thị bằng React text để không thực thi HTML. Với tên có dấu, có thể tạo URL bằng:

```js
const link = new URL("https://ten-thiep.vercel.app/");
link.searchParams.set("guest", "Minh Anh");
console.log(link.href);
```

Nút chia sẻ dùng bảng chia sẻ của thiết bị nếu được hỗ trợ; nếu không, sao chép đường link hiện tại (bao gồm tên khách). Clipboard cần HTTPS hoặc localhost; khi không khả dụng, website đưa ra ô để sao chép thủ công.

### Thay ảnh và nhạc

Đặt ảnh mới trong `public/images/` rồi sửa các đường dẫn bắt đầu bằng `/images/` trong tệp dữ liệu. Nên dùng WebP với chiều dài tối đa khoảng 1.400–1.800 px. Có thể thêm/bớt phần tử `photos`; album tự cập nhật số trang và điều hướng. Collage và cuộn phim dùng các ảnh dọc đã chọn trong `galleryPhotos` và `filmPhotos`; album có đủ 12 ảnh. Ảnh chỉ hiển thị, không mở lightbox và không phóng to/thu nhỏ.

Hero tải ưu tiên; các ảnh còn lại lazy load. Nếu ảnh thiếu, khung tự chuyển sang ảnh dự phòng để không bị vỡ giao diện. Các khung ảnh dùng `object-fit: contain`: giữ trọn mặt và mũ tốt nghiệp; ảnh dọc theo tỉ lệ 2:3 và ảnh ngang theo tỉ lệ 3:2.

Thay logo bằng file trong `public/logo/` và sửa `university.logo`. Logo UTH hiện dùng ảnh do chủ thiệp cung cấp; favicon dùng cùng ảnh. `crest.svg` là tài nguyên minh họa cũ, không còn dùng trên giao diện.

Nhạc nền được phát bằng HTML Audio từ `music.src` (hiện là MP3 trong `public/music/`). Để tuân thủ chính sách trình duyệt trên điện thoại, nhạc bắt đầu khi khách bấm **Mở thiệp**, không tự phát có tiếng trước thao tác này. Để đổi nhạc, đặt MP3/WAV hợp lệ tại `public/music/`, sửa `music.src` và `music.title`. Nếu nhạc lỗi, khách vẫn xem thiệp và dùng tự cuộn được; nút nhạc cho phép thử lại. Chỉ dùng bản nhạc bạn có quyền sử dụng.

## Lời chúc và xác nhận tham dự

Form gửi tên, lời chúc và lựa chọn tham dự đến `POST /api/rsvp`. Khách có thể chọn **Mình chỉ gửi lời chúc** (khi đó lời chúc bắt buộc). Worker kiểm tra dữ liệu, ghi bằng SQL có tham số và chỉ báo thành công sau khi D1 lưu xong. Giới hạn khoảng 5 yêu cầu/phút/IP tại mỗi vị trí Cloudflare; đây là giới hạn cơ bản, không phải CAPTCHA.

`GET /api/wishes` trả tối đa 10 lời chúc công khai mỗi trang, mới nhất trước. Thẻ lời chúc gọn trong khung cuộn riêng: tên bên trái, ngày/giờ `DD-MM HH:mm` bên phải theo múi giờ sự kiện, nội dung bên dưới. Form trắng bo góc có nút gửi nhỏ và nút bóng đèn chọn lời chúc gợi ý; gợi ý được nối vào nội dung đã viết, không tự gửi. Danh sách cập nhật ngay sau khi khách gửi thành công; khách khác xem các lời chúc mới khi tải lại thiệp. Không có nút làm mới; vẫn có **Xem thêm lời chúc** và nút thử lại khi tải lỗi. Checkbox hiển thị được bật cho lượt khách mới; khách có thể bỏ chọn để gửi riêng. Câu trả lời tham dự và mã gửi không được đưa vào API công khai. Migration `0002_public_wishes.sql` giữ toàn bộ lời chúc cũ ở chế độ riêng tư. Chạy lại migration ở local/remote nếu đã tạo database trước đó.

Sau khi server xác nhận đã lưu, thiệp mở hộp thoại cảm ơn riêng cho từng lựa chọn: tham dự, chưa chắc chắn, không tham dự hoặc chỉ gửi lời chúc. Khách tham dự thấy lời hẹn cùng thời gian/địa điểm từ `invitation.event`. Hộp thoại hỗ trợ Escape, phím Tab, đóng bằng nút hoặc nền ngoài và trả focus về form.

`localStorage` chỉ giữ bản sao của form sau khi gửi thành công để khôi phục trên trình duyệt đó. Chặn localStorage không ảnh hưởng dữ liệu đã lưu ở server. Khi mạng lỗi, form giữ nội dung và cho gửi lại. Một mã gửi giữ nguyên trong phiên mở form với cùng nội dung để tránh ghi trùng khi gửi lại; nội dung mới hoặc mở lại trang sẽ tạo lượt gửi mới, không sửa lời chúc cũ. Dữ liệu cũ từng lưu cục bộ không tự động được gửi lên server.

### Chạy thử cả API và database trên máy

```bash
npm install
npm run db:migrate:local
npm run dev:cloudflare
```

Mở `http://127.0.0.1:8787`. Database thử lưu trong `.wrangler/`, tách biệt với database thật. ID database mẫu trong `wrangler.jsonc` chỉ dành cho chạy cục bộ, cần thay trước khi deploy. Có thể mở thêm terminal chạy `npm run dev` để giao diện cập nhật tức thì; Vite chuyển tiếp `/api` đến Worker cổng 8787. Nếu chỉ chạy Vite hoặc upload riêng `dist/` lên hosting tĩnh thì chưa có dịch vụ lưu lời chúc và form sẽ báo lỗi khi gửi.

Xem dữ liệu thử:

```bash
npx wrangler d1 execute DB --local --command "SELECT name, message, attendance, created_at FROM responses ORDER BY created_at DESC;"
```

## Kiểm tra

```bash
npm test
npm run test:e2e
npm run build
```

Unit test kiểm tra validation, API, lỗi server/mạng, giới hạn gửi và cache trình duyệt. Browser test dùng Google Chrome đã cài trên máy (`channel: 'chrome'` trong `playwright.config.js`) và tự bật/tắt Vite khi cần. Test form trong trình duyệt giả lập API; cần chạy thử Worker + D1 để kiểm tra tích hợp thật. Nếu dùng Chromium của Playwright, bỏ `channel`, chạy `npx playwright install chromium` một lần.

Browser test kiểm tra 320, 375, 390, 430, 768 và 1440 px; đủ 8 section; ảnh tải được; không tràn ngang; tên khách; RSVP dạng select; ảnh cố định không zoom; album, thumbnail và vuốt trên điện thoại; bật/tắt nhạc; chia sẻ link. Screenshot được ghi vào `.qa/screenshots/`.

Animation gồm ruy băng hạ nhẹ lúc mở trang rồi đung đưa liên tục quanh điểm treo phía trên (chu kỳ 4,6 giây), các phần fade-up khi cuộn, cuộn phim chạy dọc lên theo vòng lặp liền mạch (chu kỳ 22 giây) và chữ ký mở dần từ trái sang phải. Dải ảnh dùng hai bản nối tiếp; bản lặp được ẩn khỏi trình đọc màn hình. Không animation scale trên ảnh. `prefers-reduced-motion` tắt chuyển động; nội dung vẫn hiện đầy đủ. Có kiểm thử riêng cho hai chế độ chuyển động.

## Deploy Cloudflare Workers + D1 (khuyến nghị cho source này)

Cloudflare phục vụ ảnh/giao diện từ `dist/`, Worker xử lý API và D1 lưu dữ liệu chung cho mọi khách. Không cần thuê thêm VPS. Ảnh thật có thể thay sau rồi deploy lại; database vẫn giữ dữ liệu.

1. Thay dữ liệu cá nhân trong `src/data/invitation.js`, ảnh, Maps URL, `isDemo` và `seo.siteUrl`.
2. Đăng nhập và tạo database trong tài khoản của bạn:

```bash
npx wrangler login
npx wrangler d1 create graduation-wishes
```

3. Copy `database_id` từ kết quả vào `d1_databases[0].database_id` trong `wrangler.jsonc`. Giữ binding `DB`.
4. Tạo bảng ở database thật rồi deploy:

```bash
npm run db:migrate:remote
npm run deploy
```

5. Mở link `https://graduation-invitation.<tai-khoan>.workers.dev`, gửi thử một lời chúc, kiểm tra database rồi mới chia sẻ. Link cá nhân hóa: `https://<ten-mien>/?guest=Minh%20Anh`.

### Xem lời chúc của mọi người

Đăng nhập Cloudflare → **Storage & databases → D1 → graduation-wishes → Console** và chạy:

```sql
SELECT name AS ho_ten, message AS loi_chuc, attendance AS tham_du,
       created_at AS thoi_gian_utc
FROM responses ORDER BY created_at DESC;
```

`yes`: tham dự, `no`: không tham dự, `maybe`: chưa chắc, `wish`: chỉ gửi lời chúc. Thời gian lưu UTC. Console cho chủ thiệp xem cả lời chúc riêng và RSVP; dự án chưa có trang quản trị riêng. Để ẩn một lời chúc công khai, xem `id` rồi chạy `UPDATE responses SET is_public = 0 WHERE id = 'ma-loi-chuc';`. Sao lưu SQL bằng `npx wrangler d1 export DB --remote --output ./wishes-backup.sql` và giữ file riêng, không commit.

### Gắn tên miền bạn đã mua

Tên miền vẫn mua ở nhà cung cấp hiện tại được. Để dùng Worker Custom Domain, thêm domain vào Cloudflare và hoàn tất chuyển nameserver theo hướng dẫn của Cloudflare; kiểm tra các bản ghi website/email hiện có trước khi chuyển. Sau đó vào **Workers & Pages → graduation-invitation → Settings → Domains & Routes → Add → Custom Domain**, thêm tên miền phụ như `totnghiep.tenmiencuaban.com`. Chọn subdomain giúp giữ website đang chạy trên hosting ở domain chính. Cloudflare tự quản lý DNS và chứng chỉ HTTPS cho Custom Domain. Điền URL chính thức vào `seo.siteUrl` rồi build/deploy lại.

### Nếu muốn tận dụng hosting đã mua

Nếu hosting hỗ trợ PHP + MySQL hoặc Node.js + database, có thể dùng hosting đó cho cả thiệp và API, nhưng cần viết adapter backend tương ứng; Worker hiện tại chạy trên Cloudflare. Hosting chỉ phục vụ file tĩnh không chạy được API này. Chỉ dùng Cloudflare để quản lý DNS/CDN cũng không tự tạo database hay chức năng lưu lời chúc. Bản hiện tại đã chuẩn bị theo hướng Workers + D1 và chưa được deploy vào tài khoản thật.

Tài liệu: [Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/), [D1 migrations](https://developers.cloudflare.com/d1/reference/migrations/), [Worker Custom Domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/).

## Thiết kế và nguồn tài nguyên

Video `graduation.mp4` được phân tích bằng contact sheet tại 11 mốc trong thời lượng khoảng 37 giây. Chỉ tham khảo bố cục thiệp dọc, nền lụa trắng bạc, ruy băng navy, typography serif/chữ ký, cuộn phim, mép giấy xé và nhịp cuộn. Không dùng ảnh, tên hoặc trường của người trong video làm nội dung thiệp.

Các ảnh minh họa ban đầu từ George Pak trên Pexels đã được thay bằng ảnh thật trong thiệp; thông tin nguồn tài nguyên cũ được giữ lại để tham khảo:

- [Chân dung tốt nghiệp](https://www.pexels.com/photo/young-woman-in-academic-dress-7973123/)
- [Nhóm bạn tốt nghiệp](https://www.pexels.com/photo/students-in-graduation-gowns-and-mortarboards-7972750/)
- [Hai người bạn](https://www.pexels.com/photo/students-in-graduation-gowns-7972760/)
- [Khoảnh khắc trong khuôn viên](https://www.pexels.com/photo/7973205/)
- [Giấy phép Pexels](https://www.pexels.com/license/)

Nền lụa và biểu trưng SVG được thiết kế trong dự án. `scripts/download-assets.py` là tiện ích tải lại ảnh (cần Python và Pillow); `scripts/generate-music.py` tạo lại nhạc bằng Python standard library. Hai script này không tham gia build.

Tài liệu thư viện: [Tailwind + Vite](https://tailwindcss.com/docs/installation/using-vite), [Swiper React](https://swiperjs.com/react).

# graduation-invitation
