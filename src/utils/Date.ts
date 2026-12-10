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
