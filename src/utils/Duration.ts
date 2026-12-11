// Rest timer durations: show seconds as "1:30" / "45s", and read what the person types.

// 90 -> "1:30", 45 -> "45s"
export const durationLabel = (seconds: number): string =>
  seconds < 60 ? seconds + 's' : Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');

// "45" -> 45, "2:30" -> 150; NaN when it is neither.
export const parseDuration = (text: string): number => {
  const parts = text.trim().split(':');
  if (parts.length === 2) {
    return Number(parts[0]) * 60 + Number(parts[1]);
  } else if (parts.length === 1 && parts[0].length > 0) {
    return Number(parts[0]);
  } else {
    return NaN;
  }
};
