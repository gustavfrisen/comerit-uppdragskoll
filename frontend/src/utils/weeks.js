const day = 86400000;
const week = 7 * day;
const shortDate = new Intl.DateTimeFormat("sv-SE", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

function monday(timestamp) {
  return timestamp - ((new Date(timestamp).getUTCDay() + 6) % 7) * day;
}

// ISO-vecka 1 innehåller alltid den 4 januari.
function firstMonday(year) {
  return monday(Date.UTC(year, 0, 4));
}

export function currentWeek(today = new Date()) {
  const start = monday(
    Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()),
  );
  return weekFromMonday(start);
}

function weekFromMonday(start) {
  // Torsdagen avgör vilket år veckan tillhör vid årsskiftet.
  const year = new Date(start + 3 * day).getUTCFullYear();
  return { year, number: 1 + (start - firstMonday(year)) / week };
}

export function weekCount(year) {
  return (firstMonday(year + 1) - firstMonday(year)) / week;
}

function weekLabel(start, number) {
  const end = start + 6 * day;
  return `Vecka ${number} (${shortDate.format(start)}–${shortDate.format(end)})`;
}

export function reportWeek(iso) {
  const start = Date.parse(iso);
  return weekLabel(start, weekFromMonday(start).number);
}

export function weeksOfYear(year) {
  const first = firstMonday(year);
  return Array.from({ length: weekCount(year) }, (_, index) => {
    const start = first + index * week;
    return {
      monday: new Date(start).toISOString().slice(0, 10),
      label: weekLabel(start, index + 1),
    };
  });
}
