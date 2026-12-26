// Pure arithmetic helpers. All numbers are BigInt so 10-digit inputs never overflow.
const MathCore = (() => {
  const PLACES = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands',
    'hundred thousands', 'millions', 'ten millions', 'hundred millions',
    'billions', 'ten billions', 'hundred billions'];

  function placeName(k) { return PLACES[k] || ('column ' + (k + 1) + ' from the right'); }

  // Right-aligned digit array of width W, '' for leading blanks.
  function digits(n, W) { return placeEnd(String(n), W - 1, W); }

  // Digits of string s placed so that its last digit sits in column `end`.
  function placeEnd(s, end, W) {
    const a = Array(W).fill('');
    for (let i = 0; i < s.length; i++) {
      const col = end - s.length + 1 + i;
      if (col >= 0 && col < W) a[col] = s[i];
    }
    return a;
  }

  // Is a student-entered cell value acceptable for expected value e?
  // Leading blanks may be written as 0; blankZero lets a blank stand for 0.
  function okCell(s, e, blankZero) {
    if (s === e) return true;
    if (e === '' && s === '0') return true;
    if (blankZero && (e === '0' || e === '') && s === '') return true;
    return false;
  }

  function gcd(a, b) { while (b) { [a, b] = [b, a % b]; } return a; }
  function lcm(a, b) { return a / gcd(a, b) * b; }

  function isPrime(n) {
    if (n < 2n) return false;
    if (n < 4n) return true;
    if (n % 2n === 0n) return false;
    for (let i = 3n; i * i <= n; i += 2n) if (n % i === 0n) return false;
    return true;
  }

  // Number of rows in a division ladder for a and b (sum of the highest prime powers).
  function ladderSteps(a, b) {
    let count = 0, p = 2n;
    while (a > 1n || b > 1n) {
      if (p * p > a && p * p > b) {
        // what remains in a and b (if > 1) is prime
        if (a > 1n && b > 1n && a === b) count += 1;
        else count += (a > 1n ? 1 : 0) + (b > 1n ? 1 : 0);
        break;
      }
      if (a % p === 0n || b % p === 0n) {
        count++;
        if (a % p === 0n) a /= p;
        if (b % p === 0n) b /= p;
      } else p += (p === 2n ? 1n : 2n);
    }
    return count;
  }

  // Expected long-division working rows, aligned under the dividend (width W).
  function longDivision(a, b) {
    const s = String(a), W = s.length, D = [...s].map(BigInt);
    const rows = [];
    let cur = 0n, started = false;
    for (let j = 0; j < W; j++) {
      cur = cur * 10n + D[j];
      const qd = cur / b;
      if (!started && qd === 0n && j < W - 1) continue;
      started = true;
      const prod = qd * b, rem = cur - prod;
      rows.push({ kind: 'multiply', exp: placeEnd(String(prod), j, W) });
      if (j < W - 1) rows.push({ kind: 'bring', exp: placeEnd(String(rem * 10n + D[j + 1]), j + 1, W) });
      else rows.push({ kind: 'remainder', exp: placeEnd(String(rem), j, W) });
      cur = rem;
    }
    return { q: a / b, r: a % b, W, rows };
  }

  return { placeName, digits, placeEnd, okCell, gcd, lcm, isPrime, ladderSteps, longDivision };
})();
if (typeof module !== 'undefined') module.exports = MathCore;
