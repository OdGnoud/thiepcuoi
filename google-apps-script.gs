/**
 * Google Apps Script kết nối Thiệp Cưới (RSVP + Sổ Lưu Bút) với Google Sheets
 * Hướng dẫn cài đặt:
 * 1. Tạo 1 Google Sheet mới (tại sheets.google.com)
 * 2. Vào menu: Tiện ích mở rộng (Extensions) -> Apps Script
 * 3. Xóa code cũ, dán toàn bộ file này vào và bấm Lưu (Ctrl + S)
 * 4. Bấm Triển khai (Deploy) -> Tùy chọn triển khai mới (New deployment)
 *    - Loại: Ứng dụng web (Web app)
 *    - Thực thi với tư cách (Execute as): Tôi (Me)
 *    - Ai có quyền truy cập (Who has access): Bất kỳ ai (Anyone)
 * 5. Copy URL Web App nhận được và dán vào biến GOOGLE_SCRIPT_URL trong index.html
 */

function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['Thời gian', 'Họ tên', 'Tham dự', 'Số người', 'Lời chúc']);
    }

    var data = JSON.parse(e.postData.contents);
    var now = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy HH:mm');
    var attText = data.attendance === 'yes' ? 'Sẽ tham dự' : 'Vắng mặt';

    sheet.appendRow([
      now,
      data.name || '',
      attText,
      data.count || '1',
      data.message || ''
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var lastRow = sheet.getLastRow();
    if (lastRow <= 1) {
      return ContentService
        .createTextOutput(JSON.stringify([]))
        .setMimeType(ContentService.MimeType.JSON);
    }

    var values = sheet.getRange(2, 1, lastRow - 1, 5).getValues();
    var wishes = [];
    for (var i = values.length - 1; i >= 0; i--) {
      var row = values[i];
      var msg = (row[4] || '').toString().trim();
      if (msg) {
        wishes.push({
          date: (row[0] || '').toString(),
          name: (row[1] || 'Khách mời').toString(),
          message: msg
        });
      }
    }

    return ContentService
      .createTextOutput(JSON.stringify(wishes))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify([]))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
