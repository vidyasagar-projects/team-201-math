// Run with: node --test tests/worksheets.test.js   (from the repository root)
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const js = f => path.join(__dirname, '..', 'src', 'js', f);
global.MathCore = require(js('math.js'));
const M = global.MathCore;
const W = require(js('worksheets.js'));

const fill = (def, r, vals) => def.rows[r].cells.forEach((c, i) => { if (c.edit) c.v = vals[i] || ''; });
const check = def => def.check({ rows: def.rows, W: def.W });
const PAIRS = [[3221n, 792n], [502n, 27n], [7452n, 6n], [1000n, 999n], [605n, 5n], [5n, 7n], [9999999999n, 9999999999n], [100n, 10n], [8n, 0n]];

test('addition: correct carries and answer accepted, wrong answer flagged', () => {
  for (const [a, b] of PAIRS) {
    const d = W.addition(a, b), w = d.W, da = M.digits(a, w), db = M.digits(b, w), carry = Array(w).fill('');
    let k = 0;
    for (let c = w - 1; c > 0; c--) { k = Number(da[c]) + Number(db[c]) + k > 9 ? 1 : 0; if (k) carry[c - 1] = '1'; }
    fill(d, 0, carry); fill(d, 4, M.digits(a + b, w));
    assert.ok(check(d).ok, `${a}+${b}`);
    d.rows[4].cells[w - 1].v = String((Number(d.rows[4].cells[w - 1].v) + 1) % 10);
    assert.deepStrictEqual(check(d).at, { r: 4, c: w - 1 });
  }
});

test('subtraction', () => {
  for (const [a, b] of PAIRS.filter(([a, b]) => a >= b)) {
    const d = W.subtraction(a, b);
    fill(d, 4, M.digits(a - b, d.W));
    assert.ok(check(d).ok, `${a}-${b}`);
    fill(d, 4, []);
    assert.ok(!check(d).ok);
  }
});

test('multiplication: every partial product is checked', () => {
  for (const [a, b] of PAIRS) {
    const d = W.multiplication(a, b), ds = [...String(b)].reverse().map(BigInt);
    if (ds.length > 1) ds.forEach((x, i) => fill(d, 4 + i, M.digits(a * x * 10n ** BigInt(i), d.W)));
    fill(d, d.rows.length - 1, M.digits(a * b, d.W));
    assert.ok(check(d).ok, `${a}x${b}`);
    if (ds.length > 1) { d.rows[4].cells[d.W - 1].v = '7'; assert.ok(!check(d).ok); }
  }
});

test('division: quotient, each step and remainder', () => {
  for (const [a, b] of PAIRS.filter(([a, b]) => b > 0n)) {
    const d = W.division(a, b), L = M.longDivision(a, b);
    assert.strictEqual(L.q * b + L.r, a);
    const rows = d.rows.map((r, i) => i).filter(i => i > 2 && d.rows[i].type === 'digits');
    assert.strictEqual(rows.length, L.rows.length);
    fill(d, 0, M.digits(L.q, d.W));
    L.rows.forEach((x, i) => fill(d, rows[i], x.exp));
    assert.ok(check(d).ok, `${a}/${b}`);
    fill(d, rows[rows.length - 1], []);
    assert.ok(!check(d).ok);
  }
});

test('LCM: any order of primes is accepted, non-primes are refused', () => {
  for (const steps of [[[2, 6, 9], [2, 3, 9], [3, 1, 3], [3, 1, 1]], [[3, 4, 6], [3, 4, 2], [2, 2, 1], [2, 1, 1]]]) {
    const d = W.lcm(12n, 18n);
    steps.forEach((s, i) => fill(d, i + 1, s.map(String)));
    fill(d, d.rows.length - 1, ['36']);
    assert.ok(check(d).ok);
    d.rows[1].cells[0].v = '4';
    assert.match(check(d).msg, /not a prime/);
  }
  assert.strictEqual(M.lcm(1n, 1n), 1n);
});
