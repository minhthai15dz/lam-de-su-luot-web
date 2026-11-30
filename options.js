// Trang Tùy chọn: đặt điểm mục tiêu để mở web (mặc định 8,5)
const DEFAULT_TARGET = 8.5;
const store = chrome.storage.local;
const input = document.getElementById('target');
const msg = document.getElementById('msg');
const show = x => String(x).replace('.', ',');

store.get('target', v => {
  input.value = show(typeof v.target === 'number' ? v.target : DEFAULT_TARGET);
});

document.getElementById('save').onclick = async () => {
  const n = Number(input.value.trim().replace(',', '.'));
  if (input.value.trim() === '' || !Number.isFinite(n) || n < 0 || n > 10) {
    msg.textContent = '❌ Nhập điểm từ 0 đến 10.';
    return;
  }
  const target = Math.round(n * 100) / 100;
  await store.set({ target });
  input.value = show(target);
  msg.textContent = `✅ Đã lưu: điểm mục tiêu ${show(target)}đ`;
};
input.onkeydown = e => e.key === 'Enter' && document.getElementById('save').click();
