// Builders for each chapter. Each returns a Sheet definition: rows, start cursor, and a check().
const Worksheets = (() => {
  const M = MathCore;
  const fixed = (label, arr, extra = {}) => ({ type: 'digits', label, cells: arr.map(v => ({ v, edit: false, max: 1 })), ...extra });
  const blank = (label, W, extra = {}, cellExtra = {}) =>
    ({ type: 'digits', label, cells: Array.from({ length: W }, () => ({ v: '', edit: true, max: 1, ...cellExtra })), ...extra });
  const rule = () => ({ type: 'rule' });
  const len = n => String(n).length;

  // Compare one row against expected digits, right to left. Returns the first wrong column or -1.
  function firstWrong(row, exp, blankZeroBelow = 0, allBlankZero = false) {
    const W = exp.length;
    for (let c = W - 1; c >= 0; c--) {
      const fromRight = W - 1 - c;
      if (!row.cells[c].edit) continue;
      if (!M.okCell(row.cells[c].v, exp[c], allBlankZero || fromRight < blankZeroBelow)) return c;
    }
    return -1;
  }
  const where = (sheet, r, c) => `Check the ${sheet.rows[r].label}, ${M.placeName(sheet.W - 1 - c)} column.`;

  function addition(a, b) {
    const s = a + b, W = len(s);
    const carry = blank('carry', W, { small: true, dir: 'left' });
    carry.cells[W - 1].edit = false;                     // nothing carries into the ones column
    const rows = [carry, fixed('first number', M.digits(a, W)), fixed('second number', M.digits(b, W), { prefix: '+', prefixSay: 'plus' }),
      rule(), blank('answer', W, { dir: 'left' })];
    return {
      title: `Addition: ${a} + ${b}`, W, rows, start: { r: 4, c: W - 1 },
      check(sheet) {
        const da = M.digits(a, W), db = M.digits(b, W), ans = M.digits(s, W);
        const expCarry = Array(W).fill('');
        let k = 0;
        for (let c = W - 1; c >= 0; c--) {
          const t = Number(da[c] || 0) + Number(db[c] || 0) + k;
          k = t >= 10 ? 1 : 0;
          if (c > 0) expCarry[c - 1] = String(k);
        }
        for (let c = W - 1; c >= 0; c--) {
          if (carry.cells[c].edit && !M.okCell(carry.cells[c].v, expCarry[c] === '0' ? '' : expCarry[c], true)) return { ok: false, at: { r: 0, c }, msg: where(sheet, 0, c) };
          if (!M.okCell(rows[4].cells[c].v, ans[c], false)) return { ok: false, at: { r: 4, c }, msg: where(sheet, 4, c) };
        }
        return { ok: true, msg: `${a} plus ${b} is ${s}.` };
      }
    };
  }

  function subtraction(a, b) {
    const d = a - b, W = len(a);
    const rows = [blank('borrow', W, { small: true, dir: 'stay' }, { max: 2 }),
      fixed('first number', M.digits(a, W), { strikeBy: 0 }),
      fixed('second number', M.digits(b, W), { prefix: '−', prefixSay: 'minus' }),
      rule(), blank('answer', W, { dir: 'left' })];
    return {
      title: `Subtraction: ${a} − ${b}`, W, rows, start: { r: 4, c: W - 1 },
      check(sheet) {
        const c = firstWrong(rows[4], M.digits(d, W));
        if (c >= 0) return { ok: false, at: { r: 4, c }, msg: where(sheet, 4, c) };
        return { ok: true, msg: `${a} minus ${b} is ${d}.` };
      }
    };
  }

  function multiplication(a, b) {
    const p = a * b, W = len(p), bd = [...String(b)].reverse().map(BigInt), n = bd.length;
    const carry = blank('carry', W, { small: true, dir: 'stay' });
    carry.cells[W - 1].edit = false;
    const rows = [carry, fixed('first number', M.digits(a, W)), fixed('second number', M.digits(b, W), { prefix: '×', prefixSay: 'times' }), rule()];
    const checks = [];
    if (n > 1) {
      bd.forEach((dg, i) => {
        rows.push(blank(`partial product ${i + 1}`, W, { dir: 'left', note: `× ${dg}` }));
        checks.push({ r: rows.length - 1, exp: M.digits(a * dg * 10n ** BigInt(i), W), zb: i });
      });
      rows.push(rule());
    }
    rows.push(blank('answer', W, { dir: 'left' }));
    checks.push({ r: rows.length - 1, exp: M.digits(p, W), zb: 0 });
    return {
      title: `Multiplication: ${a} × ${b}`, W, rows, start: { r: 4, c: W - 1 },
      check(sheet) {
        for (const k of checks) {
          const c = firstWrong(rows[k.r], k.exp, k.zb);
          if (c >= 0) return { ok: false, at: { r: k.r, c }, msg: where(sheet, k.r, c) };
        }
        return { ok: true, msg: `${a} times ${b} is ${p}.` };
      }
    };
  }

  function division(a, b) {
    const L = M.longDivision(a, b), W = L.W;
    const rows = [blank('quotient', W, { dir: 'right' }), { type: 'rule' },
      fixed('dividend', M.digits(a, W), { prefix: `${b} )`, prefixSay: `${b} into` })];
    const checks = [{ r: 0, exp: M.digits(L.q, W) }];
    let step = 1;
    L.rows.forEach(x => {
      const label = x.kind === 'multiply' ? `step ${step} multiply` : x.kind === 'bring' ? `step ${step++} subtract and bring down` : 'remainder';
      rows.push(blank(label, W, { dir: 'right', prefix: x.kind === 'multiply' ? '−' : '', prefixSay: x.kind === 'multiply' ? 'minus' : '' }));
      checks.push({ r: rows.length - 1, exp: x.exp });
      if (x.kind === 'multiply') rows.push(rule());
    });
    const pw = Math.max(2, len(b) * 0.75 + 1.4);
    return {
      title: `Division: ${a} ÷ ${b}`, W, rows, start: { r: 0, c: 0 }, prefixWidth: pw,
      check(sheet) {
        for (const k of checks) {
          const c = firstWrong(rows[k.r], k.exp);
          if (c >= 0) return { ok: false, at: { r: k.r, c }, msg: where(sheet, k.r, c) };
        }
        return { ok: true, msg: `${a} divided by ${b} is ${L.q}, remainder ${L.r}.` };
      }
    };
  }

  function lcm(a, b) {
    const big = a > b ? a : b, steps = M.ladderSteps(a, b), answer = M.lcm(a, b);
    const wp = len(big), wa = len(a), wb = len(b);
    const field = (name, max, edit, v = '', extra = {}) => ({ name, max, w: max, edit, v, ...extra });
    const rows = [{ type: 'fields', label: 'numbers', cells: [field('divisor', wp, false, '', { sep: true }), field('first number', wa, false, String(a)), field('second number', wb, false, String(b))] }];
    for (let i = 1; i <= steps; i++)
      rows.push({ type: 'fields', label: `step ${i}`, cells: [field('divisor', wp, true, '', { sep: true }), field('first number', wa, true), field('second number', wb, true)] });
    rows.push({ type: 'rule' });
    rows.push({ type: 'fields', label: 'LCM', prefix: 'LCM', cells: [field('answer', len(answer), true)] });
    const ansRow = rows.length - 1;
    return {
      title: `LCM of ${a} and ${b}`, W: 0, rows, start: { r: steps ? 1 : ansRow, c: 0 }, prefixWidth: 3.2,
      ruleWidth: 0,
      check(sheet) {
        let prev = [a, b];
        for (let r = 1; r <= steps; r++) {
          const [pc, c1, c2] = rows[r].cells;
          const say = (c, why) => ({ ok: false, at: { r, c }, msg: `Step ${r}, ${rows[r].cells[c].name}: ${why}` });
          if (pc.v === '') return say(0, 'write a prime number that divides one of the numbers.');
          const p = BigInt(pc.v);
          if (!M.isPrime(p)) return say(0, `${p} is not a prime number.`);
          if (prev[0] % p !== 0n && prev[1] % p !== 0n) return say(0, `${p} does not divide ${prev[0]} or ${prev[1]}.`);
          const want = prev.map(x => (x % p === 0n ? x / p : x));
          for (let k = 0; k < 2; k++) {
            const cell = [c1, c2][k];
            if (cell.v === '' || BigInt(cell.v) !== want[k])
              return say(k + 1, prev[k] % p === 0n ? `divide ${prev[k]} by ${p}.` : `${p} does not divide ${prev[k]}, so copy ${prev[k]} down.`);
          }
          prev = want;
        }
        const ac = rows[ansRow].cells[0];
        if (ac.v === '' || BigInt(ac.v) !== answer)
          return { ok: false, at: { r: ansRow, c: 0 }, msg: 'Check the LCM. Multiply all the divisors together.' };
        return { ok: true, msg: `The LCM of ${a} and ${b} is ${answer}.` };
      }
    };
  }

  function numberInput(k) {
    return {
      title: `Enter number ${k}`, W: 0, prefixWidth: 0.5, ruleWidth: 0,
      rows: [{ type: 'fields', label: `number ${k}`, cells: [{ name: '', max: 10, w: 10, edit: true, v: '' }] }],
      start: { r: 0, c: 0 }
    };
  }

  return { addition, subtraction, multiplication, division, lcm, numberInput };
})();
if (typeof module !== 'undefined') module.exports = Worksheets;
