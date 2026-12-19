import test from 'node:test';
import assert from 'node:assert/strict';
import {
  toJalali, toGregorian, isLeapJalali, jalaliMonthLength, isValidJalali,
  formatJalali, formatJalaliLong, dateToJalali, parseJalali, addDays, diffDays,
  AFGHAN_MONTHS, PERSIAN_MONTHS,
} from './index.js';

test('Nowruz anchors', () => {
  assert.deepEqual(toJalali(2024, 3, 20), { jy: 1403, jm: 1, jd: 1 });
  assert.deepEqual(toJalali(2025, 3, 21), { jy: 1404, jm: 1, jd: 1 });
  assert.deepEqual(toJalali(2026, 3, 21), { jy: 1405, jm: 1, jd: 1 });
});
test('known dates', () => {
  assert.deepEqual(toJalali(2026, 12, 19), { jy: 1405, jm: 9, jd: 28 });
  assert.deepEqual(toJalali(2000, 1, 1), { jy: 1378, jm: 10, jd: 11 });
  assert.deepEqual(toGregorian(1405, 1, 1), { gy: 2026, gm: 3, gd: 21 });
});
test('leap years', () => {
  for (const y of [1399, 1403, 1408]) assert.equal(isLeapJalali(y), true, String(y));
  for (const y of [1400, 1401, 1402, 1404, 1405]) assert.equal(isLeapJalali(y), false, String(y));
  assert.equal(jalaliMonthLength(1403, 12), 30);
  assert.equal(jalaliMonthLength(1404, 12), 29);
  assert.equal(jalaliMonthLength(1404, 1), 31);
  assert.equal(jalaliMonthLength(1404, 8), 30);
});
test('round trip over 120 years, day by day', () => {
  let prev = null;
  for (let t = Date.UTC(1950, 0, 1); t <= Date.UTC(2070, 11, 31); t += 86400000) {
    const d = new Date(t);
    const g = { gy: d.getUTCFullYear(), gm: d.getUTCMonth() + 1, gd: d.getUTCDate() };
    const j = toJalali(g.gy, g.gm, g.gd);
    assert.ok(isValidJalali(j.jy, j.jm, j.jd), JSON.stringify(j));
    assert.deepEqual(toGregorian(j.jy, j.jm, j.jd), g);
    if (prev) { // consecutive days must be consecutive in Jalali too
      const nextOk = (j.jy === prev.jy && j.jm === prev.jm && j.jd === prev.jd + 1) ||
        (j.jy === prev.jy && j.jm === prev.jm + 1 && j.jd === 1 && prev.jd === jalaliMonthLength(prev.jy, prev.jm)) ||
        (j.jy === prev.jy + 1 && j.jm === 1 && j.jd === 1 && prev.jm === 12 && prev.jd === jalaliMonthLength(prev.jy, 12));
      assert.ok(nextOk, `${JSON.stringify(prev)} -> ${JSON.stringify(j)}`);
    }
    prev = j;
  }
});
test('validation', () => {
  assert.equal(isValidJalali(1404, 12, 30), false);
  assert.equal(isValidJalali(1403, 12, 30), true);
  assert.equal(isValidJalali(1404, 13, 1), false);
  assert.throws(() => toGregorian(1404, 12, 30), RangeError);
});
test('formatting', () => {
  assert.equal(formatJalali({ jy: 1405, jm: 9, jd: 5 }), '1405/09/05');
  assert.equal(formatJalaliLong({ jy: 1405, jm: 9, jd: 28 }), '28 قوس 1405');
  assert.equal(AFGHAN_MONTHS.length, 12);
  assert.deepEqual(dateToJalali(new Date(2026, 2, 21)), { jy: 1405, jm: 1, jd: 1 });
});
test('invalid Gregorian dates are rejected', () => {
  for (const d of [[2026, 2, 31], [2026, 2, 29], [2026, 13, 1], [2026, 0, 1], [2026, 4, 31], [NaN, 1, 1], [1900, 2, 29]]) {
    assert.throws(() => toJalali(...d), RangeError, d.join('/'));
  }
  assert.deepEqual(toJalali(2024, 2, 29), { jy: 1402, jm: 12, jd: 10 });
  assert.throws(() => dateToJalali(new Date('not a date')), RangeError);
});
test('parseJalali reads typed dates', () => {
  const want = { jy: 1405, jm: 9, jd: 28 };
  for (const t of ['1405/09/28', '1405-9-28', '۱۴۰۵/۰۹/۲۸', '28 قوس 1405', '۲۸ آذر ۱۴۰۵', ' 1405.9.28 ']) {
    assert.deepEqual(parseJalali(t), want, t);
  }
});
test('parseJalali rejects bad dates', () => {
  for (const t of ['', 'abc', '1404/12/30', '1405/13/01', '1405/7/31', '28 foo 1405', '05/09/28']) {
    assert.throws(() => parseJalali(t), RangeError, t);
  }
});
test('parseJalali reads back both long formats for every month', () => {
  for (let jm = 1; jm <= 12; jm += 1) for (const names of [AFGHAN_MONTHS, PERSIAN_MONTHS]) {
    const d = { jy: 1405, jm, jd: 5 };
    assert.deepEqual(parseJalali(formatJalaliLong(d, names)), d);
  }
});

test('addDays crosses month and year boundaries', () => {
  assert.deepEqual(addDays({ jy: 1404, jm: 6, jd: 31 }, 1), { jy: 1404, jm: 7, jd: 1 }); // 31-day first half
  assert.deepEqual(addDays({ jy: 1404, jm: 7, jd: 30 }, 1), { jy: 1404, jm: 8, jd: 1 }); // 30-day second half
  assert.deepEqual(addDays({ jy: 1404, jm: 12, jd: 29 }, 1), { jy: 1405, jm: 1, jd: 1 }); // end of non-leap year (Esfand 29)
  assert.deepEqual(addDays({ jy: 1404, jm: 1, jd: 1 }, -1), { jy: 1403, jm: 12, jd: 30 }); // minus 1 from 1404/01/01 -> 1403/12/30
});

test('addDays handles leap year 1403', () => {
  assert.deepEqual(addDays({ jy: 1403, jm: 12, jd: 29 }, 1), { jy: 1403, jm: 12, jd: 30 });
  assert.deepEqual(addDays({ jy: 1403, jm: 12, jd: 29 }, 2), { jy: 1404, jm: 1, jd: 1 }); // +1 more -> 1404/01/01
  assert.deepEqual(addDays({ jy: 1403, jm: 12, jd: 30 }, 1), { jy: 1404, jm: 1, jd: 1 }); // end of leap year
  assert.deepEqual(addDays({ jy: 1404, jm: 1, jd: 1 }, -1), { jy: 1403, jm: 12, jd: 30 });
});

test('addDays supports zero and negative n', () => {
  const d = { jy: 1405, jm: 9, jd: 28 };
  assert.deepEqual(addDays(d, 0), d);
  assert.deepEqual(addDays({ jy: 1405, jm: 1, jd: 1 }, -366), { jy: 1403, jm: 12, jd: 30 }); // back across leap year 1403
});

test('diffDays is signed (b - a) and round-trips with addDays', () => {
  const a = { jy: 1403, jm: 1, jd: 1 };
  const b = { jy: 1404, jm: 1, jd: 1 };
  assert.equal(diffDays(a, b), 366); // across leap year 1403
  assert.equal(diffDays(b, a), -366);
  assert.equal(diffDays(a, a), 0);

  const cases = [
    [{ jy: 1404, jm: 6, jd: 31 }, { jy: 1404, jm: 7, jd: 1 }],
    [{ jy: 1404, jm: 12, jd: 29 }, { jy: 1405, jm: 1, jd: 1 }],
    [{ jy: 1403, jm: 12, jd: 29 }, { jy: 1404, jm: 1, jd: 1 }],
    [{ jy: 1399, jm: 1, jd: 1 }, { jy: 1405, jm: 9, jd: 28 }],
  ];
  for (const [from, to] of cases) {
    assert.deepEqual(addDays(from, diffDays(from, to)), to);
    assert.deepEqual(addDays(to, diffDays(to, from)), from);
  }
});
