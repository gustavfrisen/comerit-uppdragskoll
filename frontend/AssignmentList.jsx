import React, { useEffect, useState } from "react";
import CourseList from "./CourseList.jsx";
import { hours, money } from "./format.js";

export default function AssignmentList({ revision, onSaved }) {
  const [assignments, setAssignments] = useState(null);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    async function load() {
      setError(false);
      try {
        const response = await fetch("/api/uppdrag", { cache: "no-store" });
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (active) setAssignments(data);
      } catch {
        if (active) setError(true);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [revision, retry]);

  if (error)
    return (
      <p role="alert">
        Kunde inte hämta uppdragen.{" "}
        <button onClick={() => setRetry(retry + 1)}>Försök igen</button>
      </p>
    );
  if (!assignments) return <p role="status">Hämtar uppdrag…</p>;
  if (!assignments.length) return <p>Det finns inga uppdrag ännu.</p>;

  return assignments.map((item) => (
    <section key={item.id}>
      <h2>{item.namn}</h2>
      <dl className="summary">
        <div>
          <dt>Avtalad tid</dt>
          <dd>{hours(item.avtaladeTimmar)}</dd>
        </div>
        <div>
          <dt>Använd tid</dt>
          <dd>{hours(item.anvanda)}</dd>
        </div>
        <div>
          <dt>Återstående tid</dt>
          <dd>{hours(item.kvar)}</dd>
        </div>
        <div>
          <dt>Avtalat belopp</dt>
          <dd>{money(item.avtalatBelopp)}</dd>
        </div>
      </dl>
      <CourseList assignment={item} onSaved={onSaved} />
    </section>
  ));
}
