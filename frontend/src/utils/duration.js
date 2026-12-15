export function minutesOf({ hours = "", minutes = "" } = {}) {
  if (!/^[0-9]{0,8}$/.test(hours) || !/^[0-5]?[0-9]?$/.test(minutes))
    return null;
  return Number(hours) * 60 + Number(minutes);
}

export function duration(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!m) return h + " h";
  return h ? h + " h " + m + " min" : m + " min";
}

// API:t tar emot timmar med högst två decimaler.
export function decimalHours(minutes) {
  return Math.round((minutes * 100) / 60) / 100;
}
