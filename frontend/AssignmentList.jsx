import React, { useEffect, useState } from "react";
import CourseList from "./CourseList.jsx";

const numberFormat = new Intl.NumberFormat("sv-SE", {
  maximumFractionDigits: 2,
});

export default function AssignmentList({ onSaved }) {
  const [assignments, setAssignments] = useState([]);
  const [state, setState] = useState("loading");

  async function loadAssignments() {
    setState("loading");
    try {
      const response = await fetch("/api/uppdrag", { cache: "no-store" });
      if (!response.ok) throw new Error("Kunde inte hämta uppdragen");
      setAssignments(await response.json());
      setState("ready");
    } catch {
      setState("error");
    }
  }

  useEffect(() => {
    loadAssignments();
  }, []);

  if (state === "loading") return <p role="status">Hämtar uppdrag…</p>;
  if (state === "error")
    return (
      <section>
        <p role="alert">Kunde inte hämta uppdragen.</p>
        <button onClick={loadAssignments}>Försök igen</button>
      </section>
    );
  if (assignments.length === 0) return <p>Det finns inga uppdrag ännu.</p>;

  return assignments.map(({ id, namn, avtaladeTimmar, avtalatBelopp }) => (
    <section key={id}>
      <h2>{namn}</h2>
      <dl>
        <div>
          <dt>Avtalad tid</dt>
          <dd>
            {numberFormat.format(avtaladeTimmar)}{" "}
            {avtaladeTimmar === 1 ? "timme" : "timmar"}
          </dd>
        </div>
        <div>
          <dt>Avtalat belopp</dt>
          <dd>{numberFormat.format(avtalatBelopp)} kr</dd>
        </div>
      </dl>
      <CourseList assignmentId={id} onSaved={onSaved} />
    </section>
  ));
}
