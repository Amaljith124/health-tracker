// Small date helpers. Days are stored as local "YYYY-MM-DD" keys so a day never shifts with time zones.

const pad = (value: number): string => (value < 10 ? '0' + value : String(value));

export const toDateKey = (date: Date): string =>
  date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());

export const fromDateKey = (key: string): Date => {
  const parts = key.split('-').map(Number);
  return new Date(parts[0], parts[1] - 1, parts[2]);
};

export const todayKey = (): string => toDateKey(new Date());

export const addDays = (key: string, days: number): string => {
  const date = fromDateKey(key);
  date.setDate(date.getDate() + days);
  return toDateKey(date);
};

const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const monthNamesLong = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// "Wed, 9 Dec" style label used in lists and the day switcher.
export const dateToShow = (key: string): string => {
  const date = fromDateKey(key);
  return dayNames[date.getDay()] + ', ' + date.getDate() + ' ' + monthNames[date.getMonth()];
};

// "9/12" style label for chart axes.
export const shortDate = (key: string): string => {
  const date = fromDateKey(key);
  return date.getDate() + '/' + (date.getMonth() + 1);
};

// Every day key from `from` to `to`, both included.
export const daysBetween = (from: string, to: string): string[] => {
  const keys: string[] = [];
  let current = from;
  while (current <= to) {
    keys.push(current);
    current = addDays(current, 1);
  }
  return keys;
};

export const timeToShow = (hour: number, minute: number): string => pad(hour) + ':' + pad(minute);

// Parses "HH:MM" (24-hour). Returns null when the text is not a valid time.
export const parseTime = (text: string): { hour: number; minute: number } | null => {
  const match = /^(\d{1,2}):(\d{2})$/.exec(text.trim());
  if (match && Number(match[1]) < 24 && Number(match[2]) < 60) {
    return { hour: Number(match[1]), minute: Number(match[2]) };
  } else {
    return null;
  }
};

// The current local time as "HH:MM".
export const timeNow = (): string => {
  const now = new Date();
  return timeToShow(now.getHours(), now.getMinutes());
};

// "HH:MM" -> a Date today at that time (what the time picker needs).
export const timeToDate = (time: string): Date => {
  const parsed = parseTime(time);
  const date = new Date();
  if (parsed) {
    date.setHours(parsed.hour, parsed.minute, 0, 0);
  } else {
    // not a valid time: the picker opens at the current time
  }
  return date;
};

export const dateToTime = (date: Date): string => timeToShow(date.getHours(), date.getMinutes());

// "13:05" -> "1:05 PM", for display only (storage stays 24-hour so it sorts correctly).
export const timeToDisplay = (time: string): string => {
  const parsed = parseTime(time);
  if (parsed) {
    const suffix = parsed.hour < 12 ? 'AM' : 'PM';
    const hour12 = parsed.hour % 12 === 0 ? 12 : parsed.hour % 12;
    return hour12 + ':' + pad(parsed.minute) + ' ' + suffix;
  } else {
    return time;
  }
};

// First and last day keys of the month that contains `key`.
export const monthRange = (key: string): { from: string; to: string } => {
  const date = fromDateKey(key);
  const first = new Date(date.getFullYear(), date.getMonth(), 1);
  const last = new Date(date.getFullYear(), date.getMonth() + 1, 0);
  return { from: toDateKey(first), to: toDateKey(last) };
};

export const monthTitle = (key: string): string => {
  const date = fromDateKey(key);
  return monthNamesLong[date.getMonth()] + ' ' + date.getFullYear();
};

// Same day-of-month in the month before/after (clamped to that month's length).
export const addMonths = (key: string, months: number): string => {
  const date = fromDateKey(key);
  const target = new Date(date.getFullYear(), date.getMonth() + months, 1);
  return toDateKey(target);
};

// The grid for a month view: weeks of 7 cells, Sunday first; null for blank cells.
export const monthGrid = (key: string): (string | null)[][] => {
  const range = monthRange(key);
  const first = fromDateKey(range.from);
  const cells: (string | null)[] = [];
  for (let i = 0; i < first.getDay(); i++) {
    cells.push(null);
  }
  daysBetween(range.from, range.to).forEach((day) => cells.push(day));
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }
  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }
  return weeks;
};
