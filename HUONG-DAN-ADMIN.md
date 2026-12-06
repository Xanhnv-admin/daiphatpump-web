# Hướng dẫn trang quản trị

## Cách mở đúng (quan trọng)

Không mở trực tiếp các file HTML bằng double-click (địa chỉ `file://`) — trang quản trị chỉ chạy qua `http://localhost`.

Cách mở:

1. Double-click file **`mo-admin.bat`** trong thư mục này (cần đã cài Node.js).
   - Hoặc chạy trong terminal: `node server.mjs`
2. Trình duyệt tự mở `http://localhost:3000/quan-tri.html` — đây là trang quản trị local, dùng ngay, **không cần chọn thư mục**.
3. Sửa sản phẩm / công trình / ảnh rồi bấm **Lưu thay đổi**.
4. Tải lại trang web (`http://localhost:3000/`) để xem thay đổi.

## Nội dung sửa được

Trang quản trị local (`quan-tri.html`) có 3 mục:

- **Sản phẩm**: tên, hãng, series, ảnh, mô tả, công suất, cột áp, lưu lượng, điện áp, xuất xứ, bảo hành, giá bán (để trống = “Liên hệ báo giá”), nhóm thiết bị, sản phẩm nổi bật.
  - Thêm / xóa / lên-xuống thứ tự ngay trong form.
  - Dữ liệu lưu ở `content/products.json`.
- **Công trình trang chủ**: loại, tiêu đề, ảnh, video (mp4/webm, tùy chọn), địa điểm, quy mô, thiết bị (`content/projects.json`).
- **Công trình trang Dịch vụ**: như trên + nhóm công trình (`content/service-projects.json`).
  - Công trình có video sẽ hiện video tại card công trình (rê chuột vào để phát, dùng ảnh bìa làm poster); nên giữ video dưới khoảng 30MB để web tải nhanh.
  - Tải file ảnh/video lên xong trang tự lưu luôn — sửa chữ/giá thì vẫn phải bấm **Lưu thay đổi**.

Ảnh tải lên sẽ vào thư mục `assets/images/uploads/` — tải nhiều ảnh cùng lúc bằng ô “Ảnh bổ sung” trong từng mục.

## Thêm hàng loạt bằng Excel/CSV

Ở đầu trang quản trị có mục **“Thêm hàng loạt bằng Excel/CSV”**, áp dụng cho tab đang chọn (Sản phẩm / Công trình):

1. Bấm **Tải file mẫu** về, điền mỗi dòng một sản phẩm/công trình.
2. Chọn file `.xlsx`, `.xls` hoặc `.csv` vừa điền.
3. Chế độ mặc định **“Cập nhật theo mã/tên + thêm mới nếu chưa có”**: dòng nào trùng Mã sản phẩm (hoặc tên) thì cập nhật dòng đó, dòng mới thì thêm vào. Chọn **“Thêm mới tất cả”** nếu muốn luôn thêm dòng mới.
4. Cột giá nhập số tiền (VD: `1680000`), để trống là “Liên hệ báo giá”. Cột ảnh/video trong Excel chỉ là đường dẫn chữ — file thật vẫn tải lên bằng nút trong form như cũ.
5. Muốn nhiều ảnh cho một dòng: ở cột Ảnh ngăn cách các tên file bằng dấu `;` (VD: `a.jpg;b.jpg`) — ảnh đầu làm bìa, còn lại thành ảnh bổ sung. Chỉ cần ghi tên file trần (VD: `a.jpg`), web tự hiểu là file trong thư mục `assets/images/uploads/`.

## Tải ảnh/video hàng loạt

Ở đầu trang quản trị có mục **“Tải ảnh/video hàng loạt”**: chọn nhiều file (ảnh + video) cùng lúc để tải lên thư mục `assets/images/uploads/`, trang hiện danh sách đường dẫn kèm nút **Chép đường dẫn** để dán vào form hoặc vào Excel. Riêng ô **Ảnh** trong từng mục cũng chọn được nhiều ảnh: ảnh đầu tiên làm bìa, các ảnh còn lại tự vào “Ảnh bổ sung”.

## Còn trang /admin (Sveltia CMS) thì sao?

`http://localhost:3000/admin/index.html` là Sveltia CMS. Chế độ sửa local của nó (“Work with Local Repository”) cần Chrome/Edge và chọn thư mục gốc bằng hộp thoại của trình duyệt — bước này hay bị hủy/lỗi trên Windows, nên để sửa trên máy này hãy dùng `quan-tri.html` ở trên.

Khi đưa web lên GitHub + deploy thật, Sveltia CMS sẽ là trang quản trị chính thức trên web: sửa dòng `repo:` trong `admin/config.yml` thành repo thật rồi cấu hình đăng nhập GitHub. Cả hai trang quản trị đều ghi vào cùng 3 file JSON trong `content/`.

## Chưa sửa được trong trang quản trị đợt này

Số điện thoại/Zalo, thông tin công ty, bài viết kiến thức vẫn nằm trong `assets/js/data.js`.

## Lưu ý

- `server.mjs` chỉ dùng ở máy local, không deploy làm web server công khai.
- Trước khi lưu thay đổi quan trọng, có thể sao lưu thư mục `content/` lại.
