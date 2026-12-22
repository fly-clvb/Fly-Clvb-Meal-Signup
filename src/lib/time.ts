export function defaultDeadline(servedAt: Date): Date {
  const d = new Date(servedAt);
  d.setHours(8, 30, 0, 0);
  return d;
}

export function formatMealTime(d: Date | string): string {
  return new Date(d).toLocaleString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatDeadline(d: Date | string): string {
  return new Date(d).toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function isPast(d: Date | string): boolean {
  return new Date(d).getTime() < Date.now();
}

// For server-side text (emails, GroupMe) where there's no browser to infer a
// timezone from — pinned to the club's own timezone instead of the server's.
export function formatMealTimeForClub(d: Date | string): string {
  return new Date(d).toLocaleString("en-US", {
    timeZone: "America/New_York",
    weekday: "long",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
