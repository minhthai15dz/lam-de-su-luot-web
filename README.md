[README.md](https://github.com/user-attachments/files/35596862/README.md)
# Làm đề Sử mới được lướt web

Extension Chrome giúp ôn thi Lịch sử: mọi trang web (http/https) bị phủ một khung làm đề. Làm hết đề và đạt **điểm mục tiêu** do bạn đặt (mặc định 8,5) thì được mở web **5 phút**, hết giờ web khóa lại và phải làm lại cả đề.

- Đề mặc định: đề thi tốt nghiệp THPT 2026 môn Lịch sử, mã đề 0809 (24 câu trắc nghiệm + 4 câu đúng/sai).
- Chấm điểm theo thang thi tốt nghiệp THPT: trắc nghiệm và trả lời ngắn 0,25đ/câu; đúng/sai đúng 1 ý 0,1đ, 2 ý 0,25đ, 3 ý 0,5đ, 4 ý 1đ.
- Mỗi câu làm xong đều có lời giải. Bài đang làm được lưu lại, tải lại trang không mất.
- Mọi dữ liệu chỉ lưu trên máy bạn (`chrome.storage.local`), extension không gửi gì ra ngoài.
CÁC BẠN NÊN DÙNG NÊN DÙNG ĐỀ TỪ https://thuvienhoclieu.com ĐỂ TẢI ĐỀ LÊN THÌ SẼ OK HƠN VÌ TRONG ĐẤY ĐÃ CÓ ĐÁP ÁN Ở BÊN DƯỚI HOẶC TÙY CÁC BẠN.
## Cài đặt

1. Bấm **Code → Download ZIP** (hoặc tải ở mục **Releases**) rồi giải nén.
2. Mở `chrome://extensions` và bật **Chế độ nhà phát triển** (Developer mode).
3. Bấm **Tải tiện ích đã giải nén** (Load unpacked) và chọn thư mục chứa file `manifest.json`.
4. Mở một trang web bất kỳ để thử. Khung làm đề sẽ hiện ra.

Bản cài kiểu này không tự cập nhật. Khi có bản mới, tải lại ZIP, chép đè rồi bấm biểu tượng tải lại ở `chrome://extensions`.

## Tùy chỉnh

| Muốn đổi | Sửa ở đâu |
| --- | --- |
| Điểm mục tiêu để mở web | Gõ thẳng vào ô điểm mục tiêu ở đầu khung làm đề (nhấn Enter), hoặc đặt ở trang **Tùy chọn**: `chrome://extensions` → **Chi tiết** → **Tùy chọn tiện ích**. Mặc định 8,5 |
| Số phút được lướt web | `MINUTES` trong `lock.js` **và** `MAX_UNLOCK_MS` trong `content.js` (để cùng giá trị) |
| Đề thi | `exam.js` |

Mỗi câu trong `exam.js` có một trong ba dạng:

```js
// Trắc nghiệm: answer là số thứ tự đáp án đúng, bắt đầu từ 0 (0 = A, 3 = D)
{ type: "mc", q: "Câu 1. ...", context: "", options: ["A. ...", "B. ...", "C. ...", "D. ..."], answer: 3, explain: "Chọn D. ..." }

// Đúng/sai: 4 ý
{ type: "tf", q: "Câu 1. ...", context: "", statements: ["a) ...", "b) ...", "c) ...", "d) ..."], answers: [true, false, true, true], explains: ["...", "...", "...", "..."] }

// Trả lời ngắn
{ type: "short", q: "Câu 1. ...", context: "", answerText: "12", explain: "..." }
```

Đề phải xếp theo thứ tự: trắc nghiệm, rồi đúng/sai, rồi trả lời ngắn.

## Gỡ khi bị kẹt

Mở `chrome://extensions` và tắt hoặc gỡ extension. Các trang `chrome://` và Chrome Web Store không bị khóa.

## Lưu ý

- Extension chạy trên mọi trang web nên có thể làm gián đoạn việc đang làm. Hãy lưu bài trước khi khung khóa bật.
- Đề thi thuộc Bộ Giáo dục và Đào tạo. Lời giải trong `exam.js` chỉ để tham khảo, hãy đối chiếu với nguồn chính thức.
- Đây là công cụ tự giác. Người dùng vẫn có thể tắt extension nếu muốn.

## Giấy phép

MIT (xem file `LICENSE`).
