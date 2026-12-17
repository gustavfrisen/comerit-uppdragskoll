const numbers = new Intl.NumberFormat("sv-SE", { maximumFractionDigits: 2 });
const months = new Intl.DateTimeFormat("sv-SE", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export const number = numbers.format;
export const money = (value) => `${number(value)} kr`;
export const hours = (value) =>
  `${number(value)} ${Math.abs(value) === 1 ? "timme" : "timmar"}`;
export const monthName = (month) => months.format(new Date(month + "-01"));
export const currentMonth = () =>
  new Date().toLocaleDateString("sv-SE").slice(0, 7);
