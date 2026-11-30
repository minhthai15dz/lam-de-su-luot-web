// Phủ trang web bằng khung làm đề cho đến khi được mở khóa
(() => {
  // Thời gian mở khóa tối đa (phải khớp MINUTES trong lock.js) + 10 giây dự phòng.
  // Nếu còn lại nhiều hơn mức này thì giờ hệ thống đã bị chỉnh lùi (hoặc unlockUntil bị sửa tay) -> khóa lại.
  const MAX_UNLOCK_MS = (5 * 60 + 10) * 1000;
  let until = null, frame = null, overflow = '';
  // Nhãn góc dưới trái: thời gian còn lại
  const badge = document.createElement('div');
  badge.id = 'su-badge';
  badge.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:2147483647;pointer-events:none;border-radius:99px;padding:9px 14px;color:#fff;font:600 13px system-ui,Arial,sans-serif;background:linear-gradient(135deg,#6366f1,#ec4899)';

  function check() {
    if (until === null || !document.documentElement) return;
    if (until - Date.now() > MAX_UNLOCK_MS) {
      until = 0;
      try { chrome.storage.local.set({ unlockUntil: 0 }); } catch (e) {}
    }
    if (!badge.isConnected) document.documentElement.appendChild(badge);
    const left = Math.ceil((until - Date.now()) / 1000);
    const label = left > 0 ? `⏳ Còn ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : '🔒 Đang khóa';
    if (badge.textContent !== label) badge.textContent = label;
    if (Date.now() < until) {
      if (frame) { frame.remove(); frame = null; document.documentElement.style.overflow = overflow; }
      return;
    }
    if (!frame) {
      overflow = document.documentElement.style.overflow;
      setTimeout(() => frame && frame.focus(), 300);
      frame = document.createElement('iframe');
      frame.src = chrome.runtime.getURL('lock.html');
      frame.style.cssText = 'position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;border:0!important;z-index:2147483646!important;display:block!important;background:transparent!important;color-scheme:normal!important;backdrop-filter:blur(8px)!important';
    }
    if (!frame.isConnected) document.documentElement.appendChild(frame);
    document.documentElement.style.overflow = 'hidden';
    // Phần tử toàn màn hình nằm ở top layer, sẽ che khung khóa -> thoát toàn màn hình
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    document.querySelectorAll('video, audio').forEach(m => m.pause());
  }
  chrome.storage.local.get('unlockUntil', v => { until = v.unlockUntil || 0; check(); });
  chrome.storage.onChanged.addListener(c => {
    if (c.unlockUntil) { until = c.unlockUntil.newValue || 0; check(); }
  });
  setInterval(check, 500);
})();
