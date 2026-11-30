// Vẽ một câu hỏi. onDone nhận true/false (mc, short) hoặc mảng 4 true/false (đúng/sai)
const sameAnswer = (a, b) => {
  const n = s => s.trim().replace(/\s+/g, '').replace(/−/g, '-').replace(',', '.').toLowerCase();
  return n(a) === n(b) || (n(a) !== '' && Number(n(a)) === Number(n(b)));
};

function node(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

function renderItem(box, item, onDone) {
  box.textContent = '';
  if (item.context) box.appendChild(node('div', 'ctx', item.context));
  box.appendChild(node('div', 'q', item.q));
  const add = e => box.appendChild(e);
  const explain = text => text && add(node('div', 'why', text));

  if (item.type === 'tf') {
    const picks = [null, null, null, null];
    const rows = item.statements.map((s, k) => {
      const row = add(node('div', 'stmt'));
      row.appendChild(node('div', '', s));
      const pair = row.appendChild(node('div', 'pair'));
      const buttons = [true, false].map(value => {
        const b = pair.appendChild(node('button', '', value ? 'Đúng' : 'Sai'));
        b.type = 'button';
        b.onclick = () => {
          picks[k] = value;
          buttons.forEach(x => x.classList.toggle('sel', x === b));
          submit.disabled = picks.includes(null);
        };
        return b;
      });
      return { row, buttons };
    });
    const submit = add(node('button', 'next', 'Trả lời cả câu'));
    submit.disabled = true;
    submit.onclick = () => {
      submit.remove();
      const result = item.answers.map((a, k) => picks[k] === a);
      rows.forEach(({ row, buttons }, k) => {
        buttons.forEach(b => (b.disabled = true));
        buttons[item.answers[k] ? 0 : 1].classList.add('ok');
        if (!result[k]) buttons[picks[k] ? 0 : 1].classList.add('no');
        if (item.explains[k]) row.appendChild(node('div', 'why', item.explains[k]));
      });
      add(node('div', 'result', `Đúng ${result.filter(Boolean).length}/4 ý`));
      onDone(result);
    };
  } else if (item.type === 'short') {
    const input = add(node('input'));
    input.placeholder = 'Nhập đáp số';
    const check = add(node('button', 'next', 'Kiểm tra'));
    check.onclick = () => {
      if (!input.value.trim()) return;
      input.disabled = check.disabled = true;
      const ok = sameAnswer(input.value, item.answerText);
      add(node('div', 'result', `${ok ? '✅ Đúng' : '❌ Sai'}. Đáp án: ${item.answerText}`));
      explain(item.explain);
      onDone(ok);
    };
    input.onkeydown = e => e.key === 'Enter' && check.click();
  } else {
    const buttons = item.options.map((text, i) => {
      const b = add(node('button', 'opt', text));
      b.onclick = () => {
        buttons.forEach(x => (x.disabled = true));
        buttons[item.answer].classList.add('ok');
        if (i !== item.answer) b.classList.add('no');
        explain(item.explain);
        onDone(i === item.answer);
      };
      return b;
    });
  }
}
