import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  WeekDate,
  addWeeks,
  subtractWeeks,
  addDays,
  subtractDays,
  weekDateFromString,
  weekDateToString,
  compareWeekDates,
  isValidWeekDate,
  InvalidWeekDateError
} from '../src/index.js';

test('WeekDate constructor accepts valid dates', () => {
  const wd = new WeekDate(2020, 1, 1);
  assert.equal(wd.year, 2020);
  assert.equal(wd.week, 1);
  assert.equal(wd.day, 1);
});

test('WeekDate constructor rejects week 53 in a short year', () => {
  assert.throws(() => new WeekDate(2019, 53, 1), InvalidWeekDateError);
});

test('WeekDate constructor accepts week 53 in a long year', () => {
  const wd = new WeekDate(2020, 53, 7);
  assert.equal(wd.week, 53);
});

test('WeekDate constructor rejects non-integer values', () => {
  assert.throws(() => new WeekDate(2020, 1.5, 1), InvalidWeekDateError);
  assert.throws(() => new WeekDate(2020, 1, '1'), InvalidWeekDateError);
});

test('addWeeks rolls over the end of a year', () => {
  const start = new WeekDate(2020, 52, 3);
  const result = addWeeks(start, 1);
  assert.equal(result.year, 2020);
  assert.equal(result.week, 53);
  assert.equal(result.day, 3);
  const result2 = addWeeks(result, 1);
  assert.equal(result2.year, 2021);
  assert.equal(result2.week, 1);
  assert.equal(result2.day, 3);
});

test('addWeeks rolls over a year boundary from a short year', () => {
  const start = new WeekDate(2019, 52, 5);
  const result = addWeeks(start, 1);
  assert.equal(result.year, 2020);
  assert.equal(result.week, 1);
  assert.equal(result.day, 5);
});

test('subtractWeeks rolls back over a year boundary', () => {
  const start = new WeekDate(2021, 1, 7);
  const result = subtractWeeks(start, 1);
  assert.equal(result.year, 2020);
  assert.equal(result.week, 53);
  assert.equal(result.day, 7);
});

test('addDays rolls over a week boundary', () => {
  const start = new WeekDate(2020, 10, 7);
  const result = addDays(start, 1);
  assert.equal(result.year, 2020);
  assert.equal(result.week, 11);
  assert.equal(result.day, 1);
});

test('addDays rolls over a year boundary', () => {
  const start = new WeekDate(2020, 53, 7);
  const result = addDays(start, 1);
  assert.equal(result.year, 2021);
  assert.equal(result.week, 1);
  assert.equal(result.day, 1);
});

test('subtractDays rolls back over a week boundary', () => {
  const start = new WeekDate(2020, 11, 1);
  const result = subtractDays(start, 1);
  assert.equal(result.year, 2020);
  assert.equal(result.week, 10);
  assert.equal(result.day, 7);
});

test('addDays handles large negative offsets', () => {
  const start = new WeekDate(2020, 1, 1);
  const result = addDays(start, -1);
  assert.equal(result.year, 2019);
  assert.equal(result.week, 52);
  assert.equal(result.day, 7);
});

test('weekDateFromString parses valid strings', () => {
  const wd = weekDateFromString('2020-W01-1');
  assert.equal(wd.year, 2020);
  assert.equal(wd.week, 1);
  assert.equal(wd.day, 1);
});

test('weekDateFromString rejects invalid strings', () => {
  assert.throws(() => weekDateFromString('2020-W1-1'), InvalidWeekDateError);
  assert.throws(() => weekDateFromString('2020-W01-8'), InvalidWeekDateError);
  assert.throws(() => weekDateFromString('not a date'), InvalidWeekDateError);
});

test('weekDateToString formats correctly', () => {
  const wd = new WeekDate(2020, 1, 1);
  assert.equal(weekDateToString(wd), '2020-W01-1');
  const wd2 = new WeekDate(2020, 53, 7);
  assert.equal(weekDateToString(wd2), '2020-W53-7');
});

test('compareWeekDates orders correctly', () => {
  const a = new WeekDate(2020, 1, 1);
  const b = new WeekDate(2020, 1, 2);
  const c = new WeekDate(2020, 2, 1);
  const d = new WeekDate(2021, 1, 1);
  assert.equal(compareWeekDates(a, a), 0);
  assert.equal(compareWeekDates(a, b), -1);
  assert.equal(compareWeekDates(b, a), 1);
  assert.equal(compareWeekDates(a, c), -1);
  assert.equal(compareWeekDates(c, d), -1);
});

test('isValidWeekDate checks validity', () => {
  assert.equal(isValidWeekDate(2020, 1, 1), true);
  assert.equal(isValidWeekDate(2019, 53, 1), false);
  assert.equal(isValidWeekDate(2020, 0, 1), false);
  assert.equal(isValidWeekDate(2020, 1, 8), false);
  assert.equal(isValidWeekDate(0, 1, 1), false);
  assert.equal(isValidWeekDate(2020, 1.5, 1), false);
});
