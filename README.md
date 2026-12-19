# jalali-date-lite

Tiny Jalali (Solar Hijri) date converter with **Afghan month names** (حمل، ثور، جوزا ...). Zero dependencies.

<div dir="rtl">

## فارسی / دری
تبدیل تاریخ میلادی به شمسی و برعکس، با نام ماه‌های افغانی (حمل، ثور، جوزا، سرطان، ...). بدون هیچ وابستگی دیگر.

</div>

## Install
```bash
npm install github:AukTo1380/jalali-date-lite
```

## Use
```js
import { toJalali, toGregorian, formatJalali, formatJalaliLong, isLeapJalali, addDays, diffDays } from 'jalali-date-lite';

const j = toJalali(2026, 12, 19);   // { jy: 1405, jm: 9, jd: 28 }
formatJalali(j);                    // '1405/09/28'
formatJalaliLong(j);                // '28 قوس 1405'
toGregorian(1405, 1, 1);            // { gy: 2026, gm: 3, gd: 21 }
isLeapJalali(1403);                 // true
addDays({ jy: 1403, jm: 12, jd: 29 }, 2); // { jy: 1404, jm: 1, jd: 1 }
diffDays({ jy: 1403, jm: 1, jd: 1 }, { jy: 1404, jm: 1, jd: 1 }); // 366 (b - a)
```

| Function | What it does |
|---|---|
| `toJalali(gy, gm, gd)` | Gregorian to Jalali (month is 1 to 12). Throws `RangeError` for dates that do not exist |
| `toGregorian(jy, jm, jd)` | Jalali to Gregorian. Throws `RangeError` for dates that do not exist |
| `dateToJalali(date)` | JS `Date` to Jalali |
| `addDays(date, n)` | Add `n` days to a Jalali date (`n` may be negative or zero) |
| `diffDays(a, b)` | Signed day difference `b - a` (days from `a` to `b`), so `addDays(a, diffDays(a, b))` gives `b` |
| `isLeapJalali(jy)` / `jalaliMonthLength(jy, jm)` / `isValidJalali(...)` | Helpers |
| `formatJalali`, `formatJalaliLong` | Text output |
| `parseJalali(text)` | Reads `1405/09/28`, `۱۴۰۵-۹-۲۸` or `28 قوس 1405` |
| `AFGHAN_MONTHS`, `PERSIAN_MONTHS` | Month name lists |

Valid Jalali years: -61 to 3177. The tests convert every day from 1950 to 2070 both ways.

## Test
```bash
npm test
```

## Contributing

Help is welcome, also in Dari or Persian. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License
MIT
