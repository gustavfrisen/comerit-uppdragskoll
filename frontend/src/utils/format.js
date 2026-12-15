const numbers = new Intl.NumberFormat("sv-SE", { maximumFractionDigits: 2 });
const dates = new Intl.DateTimeFormat("sv-SE", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const months = new Intl.DateTimeFormat("sv-SE", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export const number = numbers.format;
export const money = (value) => `${number(value)} kr`;
export const hours = (value) =>
  `${number(value)} ${Math.abs(value) === 1 ? "timme" : "timmar"}`;
export const date = (iso) => dates.format(new Date(iso));
export const monthName = (month) => months.format(new Date(month + "-01"));
export const currentMonth = () =>
  new Date().toLocaleDateString("sv-SE").slice(0, 7);
