// Cài mới: tải lại các tab đang mở để content.js có hiệu lực ngay.
// Cập nhật: chỉ xóa dữ liệu cũ (đề có thể đã đổi), KHÔNG tải lại tab để không mất bài đang nhập dở.
chrome.runtime.onInstalled.addListener(async details => {
  if (details.reason === 'install') {
    for (const t of await chrome.tabs.query({})) chrome.tabs.reload(t.id).catch(() => {});
  } else if (details.reason === 'update') {
    await chrome.storage.local.remove(['exam2', 'rule', 'progress', 'answers']);
  }
});
