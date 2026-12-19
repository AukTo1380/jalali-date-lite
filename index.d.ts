export interface JalaliDate { jy: number; jm: number; jd: number }
export interface GregorianDate { gy: number; gm: number; gd: number }

/** Afghan (Dari) month names, month 1 = Hamal. */
export const AFGHAN_MONTHS: string[];
/** Iranian (Persian) month names, month 1 = Farvardin. */
export const PERSIAN_MONTHS: string[];

export function isLeapJalali(jy: number): boolean;
export function jalaliMonthLength(jy: number, jm: number): number;
export function isValidJalali(jy: number, jm: number, jd: number): boolean;
/** Gregorian to Jalali. gm is 1 to 12. Throws RangeError for dates that do not exist. */
export function toJalali(gy: number, gm: number, gd: number): JalaliDate;
/** Jalali to Gregorian. Throws RangeError for dates that do not exist. */
export function toGregorian(jy: number, jm: number, jd: number): GregorianDate;
export function dateToJalali(date: Date): JalaliDate;
/** Add n days to a Jalali date. n may be negative or zero. Throws RangeError for an invalid date or non-integer n. */
export function addDays(date: JalaliDate, n: number): JalaliDate;
/** Signed day difference: days from a to b (b - a). addDays(a, diffDays(a, b)) == b. */
export function diffDays(a: JalaliDate, b: JalaliDate): number;
export function formatJalali(date: JalaliDate, sep?: string): string;
export function formatJalaliLong(date: JalaliDate, names?: readonly string[]): string;
/** Read '1405/09/28', '۱۴۰۵-۹-۲۸' or '28 قوس 1405'. Throws RangeError if the date does not exist. */
export function parseJalali(text: string): JalaliDate;
