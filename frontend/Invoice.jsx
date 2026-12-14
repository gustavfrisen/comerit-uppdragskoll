import React, { useEffect, useState } from "react";

import { currentMonth, money, monthName, number } from "./format.js";

export default function Invoice({ revision }) {
  const [month, setMonth] = useState(currentMonth);
  const validMonth = /^[0-9]{4}-(0[1-9]|1[0-2])$/.test(month);
  const [retry, setRetry] = useState(0);
  const [rows, setRows] = useState([]);
  const [state, setState] = useState("loading");
  useEffect(() => {
    let active = true;
    async function load() {
      if (!validMonth) return;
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
  }, [month, validMonth, revision, retry]);

  return (
    <section>
      <div className="row">
        <h2>Fakturaunderlag</h2>
        <label>
          Månad
          <input
            type="month"
            placeholder="ÅÅÅÅ-MM"
            value={month}
            onChange={(event) => setMonth(event.target.value)}
          />
        </label>
      </div>
      <p>Hela veckan räknas till den månad då måndagen infaller.</p>
      {!validMonth && <p>Välj månad i formatet ÅÅÅÅ-MM.</p>}
      {validMonth && state === "loading" && <p>Hämtar underlag…</p>}
      {validMonth && state === "error" && (
        <p role="alert">
          Kunde inte hämta fakturaunderlaget.{" "}
          <button onClick={() => setRetry(retry + 1)}>Försök igen</button>
        </p>
      )}
      {validMonth && state === "ready" && rows.length === 0 && (
        <p>Inga rapporterade timmar för {monthName(month)}.</p>
      )}
      {validMonth &&
        state === "ready" &&
        rows.map((assignment) => (
          <div key={assignment.uppdragId}>
            <h3>
              {assignment.uppdragNamn} · {monthName(month)}
            </h3>
            <div className="scroll">
              <table>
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
    </section>
  );
}
