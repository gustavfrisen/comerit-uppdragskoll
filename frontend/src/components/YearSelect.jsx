import React from "react";

export default function YearSelect({ year, onChange }) {
  const first = Math.max(1000, year - 5);
  const last = Math.min(9999, year + 5);
  return (
    <label>
      År
      <select
        value={year}
        onChange={(event) => onChange(Number(event.target.value))}
      >
        {Array.from({ length: last - first + 1 }, (_, index) => (
          <option key={first + index}>{first + index}</option>
        ))}
      </select>
    </label>
  );
}
