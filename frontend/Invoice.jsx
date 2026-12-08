import React, { useEffect, useState } from "react";

const number = new Intl.NumberFormat("sv-SE");

export default function Invoice({ revision }) {
  const today = new Date();
  const [month, setMonth] = useState(() =>
    today.toLocaleDateString("sv-SE").slice(0, 7),
  );
  const [rows, setRows] = useState([]);
  const [state, setState] = useState("loading");
  useEffect(() => {
    let active = true;
    async function load() {
      if (!month) return;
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
  }, [month, revision]);

  return (
    <section>
      <h2>Fakturaunderlag</h2>
      <label>
        Månad
        <input
          type="month"
          value={month}
          onChange={(event) => setMonth(event.target.value)}
        />
      </label>
      {!month && <p>Välj månad.</p>}
      {month && state === "loading" && <p>Hämtar underlag…</p>}
      {month && state === "error" && (
        <p role="alert">Kunde inte hämta fakturaunderlaget.</p>
      )}
      {month && state === "ready" && rows.length === 0 && (
        <p>Inga rapporterade timmar för vald månad.</p>
      )}
      {month &&
        state === "ready" &&
        rows.map((assignment) => (
          <div key={assignment.uppdragId}>
            <h3>{assignment.uppdragNamn}</h3>
            <table>
              <thead>
                <tr>
                  <th>Kurs</th>
                  <th>Timmar</th>
                  <th>Belopp</th>
                </tr>
              </thead>
              <tbody>
                {assignment.kurser.map((course) => (
                  <tr key={course.kursId}>
                    <td>{course.kursNamn}</td>
                    <td>{number.format(course.timmar)}</td>
                    <td>{number.format(course.belopp)} kr</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th>Summa uppdrag</th>
                  <td>{number.format(assignment.timmar)}</td>
                  <td>{number.format(assignment.belopp)} kr</td>
                </tr>
              </tfoot>
            </table>
          </div>
        ))}
    </section>
  );
}
