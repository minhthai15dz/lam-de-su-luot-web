// Làm hết cả đề thì mở web. Đề và thời gian cố định
const MINUTES = 5; // nếu đổi, nhớ đổi MAX_UNLOCK_MS trong content.js
const DEFAULT_PASS = 8.5;
let PASS = DEFAULT_PASS; // điểm mục tiêu để mở web, chỉnh ở trang Tùy chọn của extension
const fmtScore = x => String(x).replace('.', ',');
const store = chrome.storage.local;
const box = document.getElementById('box');
const PART_TITLES = {
  mc: 'Phần I. Trắc nghiệm',
  tf: 'Phần II. Đúng / Sai',
  short: 'Phần III. Trả lời ngắn'
};
let answers = {}; // câu đã làm: mc = số thứ tự phương án (A-D); tf = mảng 4 kết quả đúng/sai; short = { ok, text }
let restoring = false;

let finished = []; // phần tử bảng điểm + nút đã hiện ở cuối đề (để dựng lại khi đổi điểm mục tiêu)

// Dòng trạng thái: "Đã làm n/N câu · cần đạt điểm mục tiêu [ô nhập]đ để mở web ..."
const doneText = node('span');
const targetInput = node('input');
targetInput.inputMode = 'decimal';
targetInput.title = 'Gõ điểm mục tiêu của bạn (0 đến 10) rồi nhấn Enter';
targetInput.setAttribute('aria-label', 'Điểm mục tiêu');
document.querySelector('.top').append(doneText, ' · cần đạt điểm mục tiêu ', targetInput, `đ để mở web ${MINUTES} phút`);

const header = () => {
  const n = Object.keys(answers).length;
  doneText.textContent = `Đã làm ${n}/${EXAM.length} câu`;
  if (document.activeElement !== targetInput) targetInput.value = fmtScore(PASS);
  document.querySelector('.fill').style.width = `${(n / EXAM.length) * 100}%`;
};

// Đổi điểm mục tiêu: nếu đã làm xong cả đề thì chấm lại theo mức mới
function setTarget(value) {
  PASS = value;
  header();
  if (finished.length) {
    finished.forEach(e => e.remove());
    finished = [];
    finish();
  }
}

targetInput.onchange = () => {
  const text = targetInput.value.trim().replace(',', '.');
  const n = Number(text);
  if (text === '' || !Number.isFinite(n) || n < 0 || n > 10) {
    targetInput.value = fmtScore(PASS); // nhập sai thì trả về giá trị cũ
    return;
  }
  const value = Math.round(n * 100) / 100;
  targetInput.value = fmtScore(value);
  store.set({ target: value }); // onChanged bên dưới sẽ cập nhật PASS và chấm lại nếu cần
};
targetInput.onkeydown = e => e.key === 'Enter' && targetInput.blur();

// Thang điểm thi tốt nghiệp THPT: mỗi câu trắc nghiệm và trả lời ngắn 0,25đ;
// mỗi câu đúng/sai: đúng 1 ý 0,1đ, 2 ý 0,25đ, 3 ý 0,5đ, 4 ý 1đ
function scoreBoard() {
  const num = x => x.toFixed(2).replace('.', ',');
  const count = t => EXAM.filter(x => x.type === t).length;
  let right = 0, shortRight = 0, part2 = 0;
  const rows = [];
  EXAM.forEach((item, i) => {
    const a = answers[i];
    if (item.type === 'mc') right += a === item.answer ? 1 : 0;
    else if (item.type === 'short') shortRight += a && a.ok ? 1 : 0;
    else {
      const n = a.filter(Boolean).length;
      const point = [0, 0.1, 0.25, 0.5, 1][n];
      part2 += point;
      rows.push([`Phần II, câu ${rows.length + 1}: đúng ${n}/4 ý`, `${num(point)}đ`]);
    }
  });
  const mc = count('mc'), tf = count('tf'), sh = count('short');
  const part1 = right * 0.25, part3 = shortRight * 0.25;
  const max = mc * 0.25 + tf + sh * 0.25;
  const total = part1 + part2 + part3;
  const board = node('div', 'report');
  board.appendChild(node('div', 'total', `Điểm thi: ${num(total)}/${num(max)}`));
  const table = board.appendChild(node('table'));
  const lines = [];
  if (mc) lines.push([`Phần I: đúng ${right}/${mc} câu`, `${num(part1)}/${num(mc * 0.25)}`]);
  if (tf) lines.push(...rows, ['Tổng phần II', `${num(part2)}/${num(tf)}`]);
  if (sh) lines.push([`Phần III: đúng ${shortRight}/${sh} câu`, `${num(part3)}/${num(sh * 0.25)}`]);
  lines.forEach(row => {
    const tr = table.appendChild(node('tr'));
    row.forEach(text => tr.appendChild(node('td', '', text)));
  });
  board.score = Math.round(total * 100) / 100;
  return board;
}

function finish() {
  const board = box.appendChild(scoreBoard());
  finished = [board];
  if (board.score < PASS) {
    board.appendChild(node('div', 'result', `Chưa đạt điểm mục tiêu (${fmtScore(PASS)}đ). Xem lại lời giải rồi làm lại cả đề.`));
    const again = box.appendChild(node('button', 'next', 'Làm lại cả đề'));
    again.onclick = () => store.remove('answers'); // trang tự tải lại với đề trống
    finished.push(again);
    board.scrollIntoView({ block: 'center' });
    return;
  }
  const b = box.appendChild(node('button', 'next', `Mở web ${MINUTES} phút`));
  finished.push(b);
  b.onclick = async () => {
    await store.remove('answers'); // lần khóa sau làm lại cả đề
    await store.set({ unlockUntil: Date.now() + MINUTES * 60000 });
  };
  board.scrollIntoView({ block: 'center' });
}

// Điền lại câu đã làm (khi tải lại trang hoặc làm ở tab khác)
function restore(cards) {
  restoring = true;
  cards.forEach((card, i) => {
    const a = answers[i];
    if (a === undefined) return;
    const type = EXAM[i].type;
    if (type === 'tf') {
      const submit = card.querySelector(':scope > button.next');
      if (!submit) return;
      card.querySelectorAll('.pair').forEach((pair, k) => {
        const picked = a[k] ? EXAM[i].answers[k] : !EXAM[i].answers[k];
        pair.children[picked ? 0 : 1].click();
      });
      submit.click();
    } else if (type === 'short') {
      const input = card.querySelector('input');
      const check = card.querySelector(':scope > button.next');
      if (!input || !check || input.disabled) return; // đã điền rồi
      input.value = a.text;
      check.click();
    } else card.querySelectorAll('button.opt')[a].click();
  });
  restoring = false;
}

async function start() {
  const saved = await store.get(['answers', 'target']);
  answers = saved.answers || {};
  if (typeof saved.target === 'number') PASS = saved.target;
  box.textContent = '';
  let part = '';
  const cards = EXAM.map((item, i) => {
    if (item.type !== part) {
      part = item.type;
      box.appendChild(node('h3', '', PART_TITLES[part] || part));
    }
    const card = box.appendChild(node('div', 'item'));
    let chosen;
    card.addEventListener('click', e => {
      const options = [...card.querySelectorAll('button.opt')];
      if (options.includes(e.target)) chosen = options.indexOf(e.target);
    }, true);
    renderItem(card, item, result => {
      if (!restoring) {
        if (item.type === 'tf') answers[i] = result;
        else if (item.type === 'short') answers[i] = { ok: result, text: card.querySelector('input').value };
        else answers[i] = chosen;
        store.set({ answers });
      }
      header();
      // đợi điền xong rồi mới hiện điểm
      queueMicrotask(() => {
        if (Object.keys(answers).length === EXAM.length && !box.querySelector('.report')) finish();
      });
    });
    return card;
  });
  restore(cards);
  header();
  chrome.storage.onChanged.addListener(c => {
    if (c.target) setTarget(typeof c.target.newValue === 'number' ? c.target.newValue : DEFAULT_PASS);
    if (!c.answers) return;
    if (!c.answers.newValue) return location.reload();
    answers = c.answers.newValue;
    restore(cards);
    header();
  });
}
start();
