import React, { useEffect, useState } from "react";

import { currentMonth, money, monthName, number } from "../utils/format.js";
import YearSelect from "./YearSelect.jsx";

const monthNames = Array.from({ length: 12 }, (_, index) =>
  new Date(2000, index, 1).toLocaleString("sv-SE", { month: "long" }),
);

export default function Invoice({ revision, assignments }) {
  const single = assignments?.length === 1 ? assignments[0] : null;
  const [month, setMonth] = useState(currentMonth);
  const [year, monthNumber] = month.split("-");
  const [retry, setRetry] = useState(0);
  const [rows, setRows] = useState([]);
  const [state, setState] = useState("loading");
  useEffect(() => {
    let active = true;
    async function load() {
      setState("loading");
      try {
        const response = await fetch(`/api/fakturaunderlag?manad=${month}`, {
          cache: "no-store",
        });
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (active) {
          setRows(data);
          setState("ready");
        }
      } catch {
        if (active) setState("error");
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [month, revision, retry]);

  return (
    <section>
      <small>{single?.namn ?? "Alla uppdrag"}</small>
      <h1>Fakturaunderlag</h1>
      <div className="invoice">
        <div className="invoice-period">
          <YearSelect
            year={Number(year)}
            onChange={(nextYear) => setMonth(`${nextYear}-${monthNumber}`)}
          />
          <label>
            Månad
            <select
              value={monthNumber}
              onChange={(event) => setMonth(`${year}-${event.target.value}`)}
            >
              {monthNames.map((name, index) => (
                <option key={name} value={String(index + 1).padStart(2, "0")}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p>Hela veckan räknas till den månad då måndagen infaller.</p>
        {state === "loading" && <p>Hämtar underlag…</p>}
        {state === "error" && (
          <p role="alert">
            Kunde inte hämta fakturaunderlaget.{" "}
            <button onClick={() => setRetry(retry + 1)}>Försök igen</button>
          </p>
        )}
        {state === "ready" && rows.length === 0 && (
          <p>Inga rapporterade timmar för {monthName(month)}.</p>
        )}
        {state === "ready" &&
          rows.map((assignment) => (
            <div key={assignment.uppdragId}>
              {!single && <h2>{assignment.uppdragNamn}</h2>}
              <div className="scroll">
                <table
                  aria-label={`${assignment.uppdragNamn} · ${monthName(month)}`}
                >
                  <thead>
                    <tr>
                      <th>Kurs</th>
                      <th>Timmar</th>
                      <th>Timpris</th>
                      <th>Belopp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {assignment.kurser.map((course) => (
                      <tr key={course.kursId}>
                        <td>{course.kursNamn}</td>
                        <td>{number(course.timmar)}</td>
                        <td>{money(course.timpris)}</td>
                        <td>{money(course.belopp)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <th>Summa uppdrag</th>
                      <td>{number(assignment.timmar)}</td>
                      <td></td>
                      <td>{money(assignment.belopp)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          ))}
      </div>
    </section>
  );
}
