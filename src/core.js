const DAYS_IN_WEEK = 7;

export class InvalidWeekDateError extends Error {
  constructor(message) {
    super(message);
    this.name = 'InvalidWeekDateError';
  }
}

export class WeekDate {
  constructor(year, week, day) {
    if (!Number.isInteger(year) || !Number.isInteger(week) || !Number.isInteger(day)) {
      throw new InvalidWeekDateError('year, week, and day must be integers');
    }
    if (year < 1 || year > 9999) {
      throw new InvalidWeekDateError('year must be between 1 and 9999');
    }
    if (week < 1 || week > 53) {
      throw new InvalidWeekDateError('week must be between 1 and 53');
    }
    if (day < 1 || day > 7) {
      throw new InvalidWeekDateError('day must be between 1 and 7 (Monday=1, Sunday=7)');
    }
    if (week === 53 && !isLongYear(year)) {
      throw new InvalidWeekDateError(`year ${year} has only 52 weeks`);
    }
    this.year = year;
    this.week = week;
    this.day = day;
  }

  toString() {
    return formatWeekDate(this);
  }

  equals(other) {
    return other instanceof WeekDate &&
      this.year === other.year &&
      this.week === other.week &&
      this.day === other.day;
  }
}

function isLongYear(year) {
  const p = (year + Math.floor(year / 4) - Math.floor(year / 100) + Math.floor(year / 400)) % 7;
  return p === 4 || p === 3;
}

function daysInYear(year) {
  return isLongYear(year) ? 371 : 364;
}

function weekCount(year) {
  return isLongYear(year) ? 53 : 52;
}

function weekDateToOrdinal(year, week, day) {
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const jan4Day = jan4.getUTCDay() || 7;
  const week1Monday = new Date(Date.UTC(year, 0, 4 - jan4Day + 1));
  const ordinal = (week - 1) * 7 + (day - 1);
  const result = new Date(week1Monday.getTime() + ordinal * 86400000);
  return {
    year: result.getUTCFullYear(),
    month: result.getUTCMonth() + 1,
    day: result.getUTCDate()
  };
}

function ordinalToWeekDate(year, month, day) {
  const date = new Date(Date.UTC(year, month - 1, day));
  const dayOfWeek = date.getUTCDay() || 7;
  const thursday = new Date(Date.UTC(year, month - 1, day - dayOfWeek + 4));
  const isoYear = thursday.getUTCFullYear();
  const jan4 = new Date(Date.UTC(isoYear, 0, 4));
  const jan4Day = jan4.getUTCDay() || 7;
  const week1Monday = new Date(Date.UTC(isoYear, 0, 4 - jan4Day + 1));
  const diff = Math.round((thursday.getTime() - week1Monday.getTime()) / 86400000);
  const week = Math.floor(diff / 7) + 1;
  return { year: isoYear, week, day: dayOfWeek };
}

export function addWeeks(wd, n) {
  if (!(wd instanceof WeekDate)) {
    throw new InvalidWeekDateError('first argument must be a WeekDate');
  }
  if (!Number.isInteger(n)) {
    throw new InvalidWeekDateError('number of weeks must be an integer');
  }
  let total = wd.week + n;
  let year = wd.year;
  while (total > weekCount(year)) {
    total -= weekCount(year);
    year += 1;
  }
  while (total < 1) {
    year -= 1;
    total += weekCount(year);
  }
  return new WeekDate(year, total, wd.day);
}

export function subtractWeeks(wd, n) {
  if (!Number.isInteger(n)) {
    throw new InvalidWeekDateError('number of weeks must be an integer');
  }
  return addWeeks(wd, -n);
}

export function addDays(wd, n) {
  if (!(wd instanceof WeekDate)) {
    throw new InvalidWeekDateError('first argument must be a WeekDate');
  }
  if (!Number.isInteger(n)) {
    throw new InvalidWeekDateError('number of days must be an integer');
  }
  const totalDays = (wd.week - 1) * 7 + (wd.day - 1) + n;
  const weeks = Math.floor(totalDays / 7);
  const dayIndex = ((totalDays % 7) + 7) % 7;
  const day = dayIndex + 1;
  return addWeeks(new WeekDate(wd.year, 1, day), weeks);
}

export function subtractDays(wd, n) {
  if (!Number.isInteger(n)) {
    throw new InvalidWeekDateError('number of days must be an integer');
  }
  return addDays(wd, -n);
}

export function weekDateFromString(str) {
  if (typeof str !== 'string') {
    throw new InvalidWeekDateError('input must be a string');
  }
  const match = /^(\d{4})-W(\d{2})-(\d)$/.exec(str);
  if (!match) {
    throw new InvalidWeekDateError('invalid week date format, expected YYYY-Www-D');
  }
  const year = parseInt(match[1], 10);
  const week = parseInt(match[2], 10);
  const day = parseInt(match[3], 10);
  return new WeekDate(year, week, day);
}

export function weekDateToString(wd) {
  if (!(wd instanceof WeekDate)) {
    throw new InvalidWeekDateError('argument must be a WeekDate');
  }
  return formatWeekDate(wd);
}

function formatWeekDate(wd) {
  const weekStr = String(wd.week).padStart(2, '0');
  return `${String(wd.year).padStart(4, '0')}-W${weekStr}-${wd.day}`;
}

export function compareWeekDates(a, b) {
  if (!(a instanceof WeekDate) || !(b instanceof WeekDate)) {
    throw new InvalidWeekDateError('both arguments must be WeekDate instances');
  }
  if (a.year !== b.year) {
    return a.year < b.year ? -1 : 1;
  }
  if (a.week !== b.week) {
    return a.week < b.week ? -1 : 1;
  }
  if (a.day !== b.day) {
    return a.day < b.day ? -1 : 1;
  }
  return 0;
}

export function isValidWeekDate(year, week, day) {
  if (!Number.isInteger(year) || !Number.isInteger(week) || !Number.isInteger(day)) {
    return false;
  }
  if (year < 1 || year > 9999) {
    return false;
  }
  if (week < 1 || week > 53) {
    return false;
  }
  if (day < 1 || day > 7) {
    return false;
  }
  if (week === 53 && !isLongYear(year)) {
    return false;
  }
  return true;
}
