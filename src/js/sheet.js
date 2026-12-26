// A worksheet: rows of cells, a cursor, typing, moving, reading aloud and checking.
// Row types:
//   digits - one cell per column, columns aligned across rows (width W)
//   fields - multi-digit boxes (number input, LCM ladder)
//   rule   - a drawn line
class Sheet {
  constructor(def) {
    this.def = def;
    this.rows = def.rows;
    this.W = def.W || 0;
    this.cur = { ...def.start };
    this.wrong = null;      // {r, c} of the cell flagged by Check
    this.result = null;     // 'ok' | 'bad' | null
  }

  cell(r = this.cur.r, c = this.cur.c) { return this.rows[r].cells[c]; }
  editable(r, c) { const x = this.rows[r] && this.rows[r].cells && this.rows[r].cells[c]; return !!(x && x.edit); }

  where() {
    const row = this.rows[this.cur.r], cell = this.cell();
    const v = cell.v === '' ? 'empty' : cell.v;
    if (row.type === 'digits') return `${row.label}, ${MathCore.placeName(this.W - 1 - this.cur.c)} column, ${v}`;
    return `${row.label}${cell.name ? ', ' + cell.name : ''}, ${v}`;
  }
  short() {
    const row = this.rows[this.cur.r];
    if (row.type === 'digits') return MathCore.placeName(this.W - 1 - this.cur.c);
    return this.cell().name || row.label;
  }

  changed() { this.wrong = null; this.result = null; }

  type(d) {
    const row = this.rows[this.cur.r], cell = this.cell();
    this.changed();
    if (row.type === 'fields') {
      if (cell.v.length >= cell.max) { Speech.say(`This box is full. Delete first.`); return; }
      cell.v += d;
      Speech.say(d);
      return;
    }
    if (cell.max > 1) {             // small borrow box: holds up to 2 digits, e.g. 13
      cell.v = cell.v.length >= cell.max ? d : cell.v + d;
      Speech.say(cell.v);
      return;
    }
    cell.v = d;
    const dir = row.dir === 'right' ? 1 : row.dir === 'left' ? -1 : 0;
    if (dir && this.editable(this.cur.r, this.cur.c + dir)) {
      this.cur.c += dir;
      Speech.say(`${d}. Now ${this.short()}.`);
    } else Speech.say(d);
  }

  move(dx) {
    let c = this.cur.c + dx;
    while (c >= 0 && c < this.rows[this.cur.r].cells.length && !this.editable(this.cur.r, c)) c += dx;
    if (c < 0 || c >= this.rows[this.cur.r].cells.length) {
      Speech.say(dx < 0 ? 'Already at the left end.' : 'Already at the right end.'); return;
    }
    this.cur.c = c;
    Speech.say(this.where());
  }

  moveRow(dy) {
    let r = this.cur.r + dy;
    while (r >= 0 && r < this.rows.length && !(this.rows[r].cells || []).some(x => x.edit)) r += dy;
    if (r < 0 || r >= this.rows.length) { Speech.say(dy < 0 ? 'Already at the top row.' : 'Already at the bottom row.'); return; }
    const cells = this.rows[r].cells;
    let best = -1;
    cells.forEach((x, i) => { if (x.edit && (best < 0 || Math.abs(i - this.cur.c) < Math.abs(best - this.cur.c))) best = i; });
    this.cur = { r, c: best };
    Speech.say(this.where());
  }

  del() {
    const row = this.rows[this.cur.r], cell = this.cell();
    this.changed();
    if (cell.v === '') { Speech.say('Already empty.'); return; }
    cell.v = row.type === 'fields' ? cell.v.slice(0, -1) : '';
    Speech.say(cell.v === '' ? 'Deleted. Empty.' : `Deleted. Now ${cell.v}.`);
  }

  rowText(row) {
    if (row.type === 'fields') return row.cells.map(x => (x.name ? x.name + ' ' : '') + (x.v || 'empty')).join(', ');
    const vals = row.cells.map(x => x.v);
    if (row.small) {
      const parts = [];
      vals.forEach((v, i) => { if (v !== '') parts.push(`${v} over ${MathCore.placeName(this.W - 1 - i)}`); });
      return parts.length ? parts.join(', ') : 'empty';
    }
    const s = vals.join('');
    if (s === '') return 'empty';
    // digit by digit, so blank columns are noticed
    return vals.map(v => v === '' ? 'blank' : v).join(' ').replace(/^(blank )+/, '');
  }

  readAll() {
    const parts = [this.def.title];
    this.rows.forEach(row => { if (row.type !== 'rule') parts.push(`${row.label}: ${(row.prefixSay ? row.prefixSay + ' ' : '')}${this.rowText(row)}`); });
    Speech.say(parts.join('. ') + '.');
  }

  check() {
    if (!this.def.check) return;
    const res = this.def.check(this);
    if (res.ok) { this.result = 'ok'; this.wrong = null; Speech.say('Correct! Well done. ' + (res.msg || '')); }
    else {
      this.result = 'bad';
      if (res.at) { this.wrong = res.at; this.cur = { ...res.at }; }
      Speech.say('Not yet. ' + res.msg);
    }
  }

  render(root) {
    root.innerHTML = '';
    root.className = 'sheet';
    root.setAttribute('aria-label', this.def.title);
    const pw = this.def.prefixWidth || 2;
    this.rows.forEach((row, r) => {
      const line = document.createElement('div');
      line.className = 'srow ' + row.type + (row.small ? ' small' : '');
      if (row.type === 'rule') {
        line.style.width = this.W ? `calc(${pw} * var(--fs) + ${this.W} * var(--cell))` : '100%';
        root.append(line); return;
      }
      const pre = document.createElement('span');
      pre.className = 'prefix';
      pre.style.width = `calc(${pw} * var(--fs))`;
      pre.textContent = row.prefix || '';
      line.append(pre);
      row.cells.forEach((x, c) => {
        const s = document.createElement('span');
        let cls = 'cell';
        if (x.edit) cls += ' edit';
        if (row.type === 'fields') { cls += ' field'; s.style.width = `calc(${x.w || x.max} * 0.75em + 0.6em)`; }
        if (x.sep) cls += ' sep';
        if (this.cur.r === r && this.cur.c === c) cls += ' cursor';
        if (this.wrong && this.wrong.r === r && this.wrong.c === c) cls += ' wrong';
        if (row.strikeBy != null) {
          const b = this.rows[row.strikeBy].cells[c];
          if (b && b.v !== '' && b.v !== x.v) cls += ' struck';
        }
        s.className = cls;
        s.textContent = x.v;
        line.append(s);
      });
      if (row.note) { const n = document.createElement('span'); n.className = 'note'; n.textContent = row.note; line.append(n); }
      root.append(line);
    });
    const cur = root.querySelector('.cursor');
    if (cur) cur.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const st = document.getElementById('status');
    st.className = 'status ' + (this.result || '');
    st.textContent = this.result === 'ok' ? '✓ Correct' : this.result === 'bad' ? '✗ Try again' : '';
  }
}
