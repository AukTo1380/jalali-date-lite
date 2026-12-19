// Jalali (Solar Hijri) <-> Gregorian conversion.
// Uses the well-known 33-year-cycle break table (valid for Jalali years -61 to 3177).

const BREAKS = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];

/** Afghan (Dari) month names, month 1 = Hamal. */
export const AFGHAN_MONTHS = ['حمل', 'ثور', 'جوزا', 'سرطان', 'اسد', 'سنبله', 'میزان', 'عقرب', 'قوس', 'جدی', 'دلو', 'حوت'];
/** Iranian (Persian) month names, month 1 = Farvardin. */
export const PERSIAN_MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];

const div = (a, b) => Math.trunc(a / b);
const mod = (a, b) => a - Math.trunc(a / b) * b;

function jalCal(jy, withoutLeap) {
  const bl = BREAKS.length;
  const gy = jy + 621;
  let leapJ = -14;
  let jp = BREAKS[0];
  let jump = 0;
  if (jy < jp || jy >= BREAKS[bl - 1]) throw new RangeError(`Jalali year out of range: ${jy}`);
  for (let i = 1; i < bl; i += 1) {
    const jm = BREAKS[i];
    jump = jm - jp;
    if (jy < jm) break;
    leapJ += div(jump, 33) * 8 + div(mod(jump, 33), 4);
    jp = jm;
  }
  let n = jy - jp;
  leapJ += div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
  if (mod(jump, 33) === 4 && jump - n === 4) leapJ += 1;
  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
  const march = 20 + leapJ - leapG;
  if (withoutLeap) return { gy, march };
  if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33;
  let leap = mod(mod(n + 1, 33) - 1, 4);
  if (leap === -1) leap = 4;
  return { leap, gy, march };
}

function g2d(gy, gm, gd) {
  let d = div((gy + div(gm - 8, 6) + 100100) * 1461, 4) + div(153 * mod(gm + 9, 12) + 2, 5) + gd - 34840408;
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
  return d;
}

function d2g(jdn) {
  let j = 4 * jdn + 139361631;
  j += div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  const i = div(mod(j, 1461), 4) * 5 + 308;
  const gd = div(mod(i, 153), 5) + 1;
  const gm = mod(div(i, 153), 12) + 1;
  const gy = div(j, 1461) - 100100 + div(8 - gm, 6);
  return { gy, gm, gd };
}

function j2d(jy, jm, jd) {
  const r = jalCal(jy, true);
  return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
}

function d2j(jdn) {
  const gy = d2g(jdn).gy;
  let jy = gy - 621;
  const r = jalCal(jy, false);
  const jdn1f = g2d(gy, 3, r.march);
  let k = jdn - jdn1f;
  if (k >= 0) {
    if (k <= 185) return { jy, jm: 1 + div(k, 31), jd: mod(k, 31) + 1 };
    k -= 186;
  } else {
    jy -= 1;
    k += 179;
    if (r.leap === 1) k += 1;
  }
  return { jy, jm: 7 + div(k, 30), jd: mod(k, 30) + 1 };
}

function gregorianMonthLength(gy, gm) {
  if (gm === 2) return gy % 4 === 0 && (gy % 100 !== 0 || gy % 400 === 0) ? 29 : 28;
  return [4, 6, 9, 11].includes(gm) ? 30 : 31;
}

/** True if the Jalali year is a leap year (Esfand/Hoot has 30 days). */
export function isLeapJalali(jy) {
  return jalCal(jy, false).leap === 0;
}

/** Days in a Jalali month. */
export function jalaliMonthLength(jy, jm) {
  if (jm < 1 || jm > 12) throw new RangeError('month must be 1 to 12');
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  return isLeapJalali(jy) ? 30 : 29;
}

/** Check that a Jalali date really exists. */
export function isValidJalali(jy, jm, jd) {
  return Number.isInteger(jy) && Number.isInteger(jm) && Number.isInteger(jd) &&
    jy >= -61 && jy <= 3177 && jm >= 1 && jm <= 12 && jd >= 1 && jd <= jalaliMonthLength(jy, jm);
}

/** Gregorian -> Jalali. gm is 1 to 12. Throws RangeError for dates that do not exist. */
export function toJalali(gy, gm, gd) {
  const ok = [gy, gm, gd].every(Number.isInteger) && gm >= 1 && gm <= 12 && gd >= 1 && gd <= gregorianMonthLength(gy, gm);
  if (!ok) throw new RangeError(`Invalid Gregorian date: ${gy}/${gm}/${gd}`);
  return d2j(g2d(gy, gm, gd));
}

/** Jalali -> Gregorian. */
export function toGregorian(jy, jm, jd) {
  if (!isValidJalali(jy, jm, jd)) throw new RangeError(`Invalid Jalali date: ${jy}/${jm}/${jd}`);
  return d2g(j2d(jy, jm, jd));
}

/** Convert a JS Date (its local calendar day) to Jalali. */
export function dateToJalali(date) {
  return toJalali(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

/** Add n days to a Jalali date. n may be negative or zero. */
export function addDays({ jy, jm, jd }, n) {
  if (!isValidJalali(jy, jm, jd)) throw new RangeError(`Invalid Jalali date: ${jy}/${jm}/${jd}`);
  if (!Number.isInteger(n)) throw new RangeError(`Invalid day count: ${n}`);
  return d2j(j2d(jy, jm, jd) + n);
}

/** Signed day difference: days from a to b (b - a). addDays(a, diffDays(a, b)) == b. */
export function diffDays(a, b) {
  if (!isValidJalali(a.jy, a.jm, a.jd)) throw new RangeError(`Invalid Jalali date: ${a.jy}/${a.jm}/${a.jd}`);
  if (!isValidJalali(b.jy, b.jm, b.jd)) throw new RangeError(`Invalid Jalali date: ${b.jy}/${b.jm}/${b.jd}`);
  return j2d(b.jy, b.jm, b.jd) - j2d(a.jy, a.jm, a.jd);
}

/** 'YYYY/MM/DD' string. */
export function formatJalali({ jy, jm, jd }, sep = '/') {
  const p = (n) => String(n).padStart(2, '0');
  return `${jy}${sep}${p(jm)}${sep}${p(jd)}`;
}

/** Long form, e.g. '28 قوس 1405'. Afghan names by default. */
export function formatJalaliLong({ jy, jm, jd }, names = AFGHAN_MONTHS) {
  return `${jd} ${names[jm - 1]} ${jy}`;
}

/**
 * Read a typed Jalali date such as '1405/09/28', '۱۴۰۵-۹-۲۸' or '28 قوس 1405'.
 * Afghan and Iranian month names both work. Throws RangeError if the date does not exist.
 */
export function parseJalali(text) {
  const s = String(text)
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x6f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660))
    .trim();
  let jy, jm, jd;
  let m = /^(\d{4})[/.-](\d{1,2})[/.-](\d{1,2})$/.exec(s);
  if (m) [jy, jm, jd] = m.slice(1).map(Number);
  else if ((m = /^(\d{1,2})\s+(\S+)\s+(\d{4})$/.exec(s))) {
    jd = Number(m[1]);
    jm = Math.max(AFGHAN_MONTHS.indexOf(m[2]), PERSIAN_MONTHS.indexOf(m[2])) + 1;
    jy = Number(m[3]);
  }
  if (!isValidJalali(jy, jm, jd)) throw new RangeError(`Invalid Jalali date: ${text}`);
  return { jy, jm, jd };
}
