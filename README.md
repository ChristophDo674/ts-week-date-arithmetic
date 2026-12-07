# ts-week-date-arithmetic

Arithmetic on ISO 8601 week dates (year, week number, day of week) without converting to ordinal dates.

```js
import {
  WeekDate,
  addWeeks,
  subtractWeeks,
  addDays,
  subtractDays,
  weekDateFromString,
  weekDateToString,
  compareWeekDates,
  isValidWeekDate
} from 'ts-week-date-arithmetic';

const start = new WeekDate(2020, 52, 3);
const next = addWeeks(start, 1); // WeekDate { year: 2020, week: 53, day: 3 }
const dayAfter = addDays(next, 1); // WeekDate { year: 2021, week: 1, day: 4 }

weekDateToString(start); // '2020-W52-3'
weekDateFromString('2019-W52-5'); // WeekDate { year: 2019, week: 52, day: 5 }
compareWeekDates(start, next); // -1
isValidWeekDate(2019, 53, 1); // false
```

## Why this exists

Converting a week date to an ordinal date, doing arithmetic, and converting back is correct but hides the structure of the problem: a week date is a year, a week number, and a day number. This library performs the arithmetic directly on those three fields. The trade-off is that it must know how many weeks each ISO year has, which is a small amount of calendar logic, but it never constructs a `Date` for the arithmetic itself. (The `Date` object is used only for the ISO year length calculation, which depends on the Gregorian calendar.)

## The awkward edge

ISO week 53 exists only in long years. `new WeekDate(2019, 53, 1)` throws `InvalidWeekDateError`, and `isValidWeekDate(2019, 53, 1)` returns `false`. When you add a week to week 52 of a short year, the result is week 1 of the next year, not week 53. The library handles this by consulting the year length for every rollover.

## API

All functions are exported from the package root.

- `new WeekDate(year, week, day)` — constructs a week date. `year` is the ISO week-numbering year (1–9999), `week` is 1–53, `day` is 1–7 (Monday=1, Sunday=7). Throws `InvalidWeekDateError` for invalid input.
- `addWeeks(wd, n)` — returns a new `WeekDate` `n` weeks after `wd`. `n` may be negative.
- `subtractWeeks(wd, n)` — returns a new `WeekDate` `n` weeks before `wd`.
- `addDays(wd, n)` — returns a new `WeekDate` `n` days after `wd`. `n` may be negative.
- `subtractDays(wd, n)` — returns a new `WeekDate` `n` days before `wd`.
- `weekDateFromString(str)` — parses `YYYY-Www-D` (e.g. `'2020-W01-1'`) and returns a `WeekDate`. Throws on invalid format or invalid date.
- `weekDateToString(wd)` — formats a `WeekDate` as `YYYY-Www-D`.
- `compareWeekDates(a, b)` — returns -1, 0, or 1.
- `isValidWeekDate(year, week, day)` — returns a boolean. Does not throw.
- `InvalidWeekDateError` — the error class thrown by constructors and functions for invalid input.

## Design notes

The window stores values eagerly rather than keeping running aggregates. Running
sums drift with floating point over long streams, and recomputing from a small
buffer is cheap enough that the drift is not worth the speed.

