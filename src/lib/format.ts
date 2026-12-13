// Display helpers shared by admin pages and the PDF. Times are shown in India time.

const dateTime = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "Asia/Kolkata",
});

const dateOnly = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

/** "13 Dec 2026, 4:05 pm" */
export function formatDateTime(iso: string) {
  return dateTime.format(new Date(iso));
}

/** "13 Dec 2026" */
export function formatDate(iso: string) {
  return dateOnly.format(new Date(iso));
}

/** "Today", "Yesterday", or "13 Dec" style relative label for lists. */
export function formatRelativeDay(iso: string, now = new Date()) {
  const key = (d: Date) => dateOnly.format(d);
  const today = key(now);
  const yesterday = key(new Date(now.getTime() - 86_400_000));
  const day = key(new Date(iso));
  if (day === today) return "Today";
  if (day === yesterday) return "Yesterday";
  return day;
}
