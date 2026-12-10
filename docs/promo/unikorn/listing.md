# Unikorn listing copy

## Step 1: Cơ bản

- Tư cách: Sản phẩm của tôi
- Liên kết: `memstats.chungxon.dev`
- Tên sản phẩm: MemStats
- Slug: `memstats`
- Slogan (max 70, không lặp tên): Xem user, app nào đang ngốn RAM ngay trên menu bar Mac
- Danh mục: Tiện ích / Tối ưu hệ thống

### Mô tả chi tiết (min 500, max 4000)

The field is a rich text editor: typing "1. " starts a numbered list, so type only the first number
and drop "2. " to "4. ". It also turns `name.app` into a link (a real domain), so do not write `MemStats.app`.

```text
MemStats là ứng dụng menu bar cho macOS. Ứng dụng cho bạn biết user nào, app nào và process nào đang dùng RAM, kèm áp lực bộ nhớ (memory pressure), swap và lịch sử ngắn, tất cả trong một popover.

VẤN ĐỀ
Mac chậm, RAM báo vàng, nhưng Activity Monitor chỉ liệt kê hàng trăm process rời rạc. Trên máy Mac dùng chung nhiều tài khoản, càng khó biết ai đang chiếm bộ nhớ.

TOP USERS
Biểu đồ donut chia RAM theo từng user.
Bấm vào một user để lọc History, Top Apps và Top Processes theo user đó.

HISTORY
Biểu đồ đường hoặc heatmap, tô màu theo áp lực bộ nhớ.
Có gợi ý khi RAM của một user cứ tăng mãi.

TOP APPS
Gom các helper process về đúng app đã mở chúng, ví dụ Safari, Xcode hay Docker.
Xem dạng danh sách hoặc treemap.

QUIT NGAY TẠI DÒNG
Chuột phải vào app hoặc process của bạn để Quit hoặc Force Quit.
Force Quit hỏi lại ngay tại dòng đó, bấm Return để xác nhận.

TÙY CHỈNH
Chọn phần nào hiện trong popover, thứ tự và kiểu hiển thị.
Chỉnh tần suất cập nhật, số dòng hiển thị, giao diện sáng hoặc tối.
Có 8 ngôn ngữ, gồm tiếng Việt.

NHẸ VÀ RIÊNG TƯ
Khoảng 35 MB RAM, CPU trung bình 0,16% (đo trên MacBook Pro M1, popover đóng).
Không gửi dữ liệu ra ngoài, không cần tài khoản.

AI NÊN DÙNG
Lập trình viên chạy Xcode, Docker, Node làm đầy RAM.
Gia đình, phòng lab, văn phòng dùng chung một máy Mac nhiều tài khoản.
Ai muốn biết vì sao Mac chậm mà không phải mở Activity Monitor.

KHÁC GÌ SO VỚI CÁC APP KHÁC
Activity Monitor không gom RAM theo user hay theo app.
Stats và iStat Menus theo dõi nhiều chỉ số hệ thống. MemStats chỉ tập trung vào RAM và chia theo từng user.
Miễn phí và mã nguồn mở (MIT).

LÀM THẾ NÀO ĐỂ BẮT ĐẦU
1. Cần macOS 14 Sonoma trở lên, chip Apple Silicon hoặc Intel.
2. Tải file MemStats zip trên GitHub Releases, giải nén, kéo app MemStats vào thư mục Applications.
3. Lần đầu mở, macOS sẽ chặn vì app chưa notarize: vào System Settings > Privacy & Security, bấm "Open Anyway".
4. Bấm mục RAM trên menu bar để mở popover. Chuột phải để bật Open at Login.

Báo lỗi: Settings > Report a Bug trong ứng dụng.
Website: https://memstats.chungxon.dev?utm_source=unikorn
Mã nguồn Open Source: https://github.com/sown-oss/MemStats
```

### Hình ảnh

Logo `logo.png`, images `01` to `06` in this order (01 is the cover).

## Step 2: Chi tiết

- Video giới thiệu (YouTube only): none yet. Upload `docs/promo/out/memstats-wide.mp4` to YouTube first, then add the link
- Màu chủ đạo: Xanh lá (closest swatch to the site accent `#3fb579`)
- Mô hình giá: Mã nguồn mở
- Công nghệ: Swift, SwiftUI (pick from the list only; AppKit is not in it)
- Tags (max 5, pick from the list; Enter takes the first match, not what you typed):
  macos, menu bar, Memory, open source, system monitor (new tag)
- GitHub: https://github.com/sown-oss/MemStats (the field may start with `https://github.com/`, clear it first)
- Liên kết khác: "Tải về" https://github.com/sown-oss/MemStats/releases
- Khuyến mãi ra mắt: none (free app)

## Step 3: Hoàn tất

The maker passes "Xác thực bảo mật" (CAPTCHA) and clicks "Gửi sản phẩm", which accepts the
Terms and Community Guidelines.
