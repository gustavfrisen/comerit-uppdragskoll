import React, { useEffect, useState } from "react";
import TimeReports from "./TimeReports.jsx";
import { hours, money, number } from "./format.js";

function CourseBalance({ course }) {
  const { namn, anvanda, kvar, varning, avtaladeTimmar, avtalatBelopp } =
    course;
  const percent = (anvanda / avtaladeTimmar) * 100;
  const level = kvar <= 0 ? "full" : varning ? "near" : "normal";
  const status =
    kvar < 0
      ? `Överskriden med ${hours(-kvar)}`
      : kvar === 0
        ? "Hela ramen är förbrukad"
        : varning
          ? "Närmar sig gränsen"
          : "Inom avtalad ram";

  return (
    <article data-level={level}>
      <div className="row">
        <h4>{namn}</h4>
        <strong>{number(percent)} %</strong>
      </div>
      <progress
        aria-label={`Använd tid på ${namn}`}
        max={avtaladeTimmar}
        value={Math.min(anvanda, avtaladeTimmar)}
      />
      <div>
        {number(anvanda)} av {hours(avtaladeTimmar)} · {money(avtalatBelopp)}
      </div>
      <p className="balance">
        {status}
        {kvar > 0 && ` · ${hours(kvar)} kvar`}
      </p>
    </article>
  );
}

export default function CourseList({ assignment, onSaved }) {
  const [courses, setCourses] = useState(null);
  const [selectedId, setSelectedId] = useState("");
  const [error, setError] = useState(false);
  const [revision, setRevision] = useState(0);
  const refresh = () => setRevision((value) => value + 1);

  useEffect(() => {
    let active = true;
    async function load() {
      setError(false);
      try {
        const response = await fetch(`/api/uppdrag/${assignment.id}/kurser`, {
          cache: "no-store",
        });
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (active) setCourses(data);
      } catch {
        if (active) setError(true);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [assignment.id, revision]);

  if (error)
    return (
      <p role="alert">
        Kunde inte hämta kurserna.{" "}
        <button onClick={refresh}>Försök igen</button>
      </p>
    );
  if (!courses) return <p role="status">Hämtar kurser…</p>;
  const course = courses.find((item) => item.id === selectedId) ?? courses[0];
  if (!course) return <p>Inga kurser ännu.</p>;

  return (
    <>
      <h3>Kurser</h3>
      <div className="courses" aria-live="polite">
        {courses.map((item) => (
          <CourseBalance key={item.id} course={item} />
        ))}
      </div>
      <h3>Registrera tid för {assignment.namn}</h3>
      <label className="course-picker">
        Kurs
        <select
          value={course.id}
          onChange={(event) => setSelectedId(event.target.value)}
        >
          {courses.map((item) => (
            <option key={item.id} value={item.id}>
              {item.namn}
            </option>
          ))}
        </select>
      </label>
      <TimeReports
        key={course.id}
        course={course}
        onSaved={() => {
          refresh();
          onSaved();
        }}
      />
    </>
  );
}
