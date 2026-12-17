import React, { useState } from "react";
import TimeReports from "./TimeReports.jsx";
import { money, number } from "../utils/format.js";
import { reportWeek } from "../utils/weeks.js";
import useList from "../hooks/useList.js";

function History({ course }) {
  const { data, error, retry } = useList(
    `/api/kurser/${course.id}/tidrapporter`,
  );
  if (error)
    return (
      <p role="alert">
        Kunde inte hämta rapporterna.{" "}
        <button onClick={retry}>Försök igen</button>
      </p>
    );
  if (!data) return <p role="status">Hämtar rapporter…</p>;
  if (!data.length) return <p>Inga tidrapporter ännu.</p>;
  return (
    <div className="scroll">
      <table aria-label={"Tidrapporter för " + course.namn}>
        <thead>
          <tr>
            <th>Konsult</th>
            <th>Vecka</th>
            <th>Timmar</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={row.id}>
              <td>{row.konsultNamn}</td>
              <td title={row.veckostart}>{reportWeek(row.veckostart)}</td>
              <td>{number(row.timmar)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CourseBalance({ course }) {
  const [open, setOpen] = useState(false);
  const { namn, anvanda, kvar, varning, avtaladeTimmar, avtalatBelopp } =
    course;
  const level = kvar <= 0 ? "full" : varning ? "near" : "normal";
  const status =
    kvar < 0
      ? "Överskriden"
      : kvar === 0
        ? "Förbrukad"
        : varning
          ? "Nästan slut"
          : "Inom ramen";
  return (
    <article data-level={level}>
      <div className="course-line">
        <div>
          <h2>{namn}</h2>
          <small>{money(avtalatBelopp)}</small>
        </div>
        <div className="usage">
          <div className="row">
            <span>
              {number(anvanda)} av {number(avtaladeTimmar)} h
            </span>
            <small>{number((anvanda / avtaladeTimmar) * 100)} %</small>
          </div>
          <progress
            aria-label={`Använd tid på ${namn}`}
            max={avtaladeTimmar}
            value={Math.min(anvanda, avtaladeTimmar)}
          />
        </div>
        <div className="balance">
          <strong>
            {number(Math.abs(kvar))} h {kvar < 0 ? "över" : "kvar"}
          </strong>
          <small>{status}</small>
        </div>
        <div className="course-actions">
          <button
            className="link"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? "Dölj" : "Visa"} rapporter
          </button>
        </div>
      </div>
      {open && <History course={course} />}
    </article>
  );
}

export default function CourseList({
  assignment,
  revision,
  weekly,
  ...props
}) {
  const { data, error, retry, loading } = useList(
    `/api/uppdrag/${assignment.id}/kurser`,
    revision,
  );
  const [started, setStarted] = useState(false);
  React.useEffect(() => {
    if (weekly) setStarted(true);
  }, [weekly]);
  if (error)
    return (
      <p role="alert">
        Kunde inte hämta kurserna. <button onClick={retry}>Försök igen</button>
      </p>
    );
  if (!data) return <p role="status">Hämtar kurser…</p>;
  if (!data.length) return <p>Inga kurser ännu.</p>;
  return (
    <>
      {!weekly && (
        <>
          <div className="courses">
            <div className="course-line headings">
              <span>Kurs</span>
              <span>Använd tid</span>
              <span className="balance">Saldo</span>
            </div>
            {data.map((course) => (
              <CourseBalance key={course.id} course={course} />
            ))}
          </div>
        </>
      )}
      {(weekly || started) && (
        <div hidden={!weekly}>
          <TimeReports
            assignment={assignment}
            courses={data}
            revision={revision}
            refreshing={loading}
            {...props}
          />
        </div>
      )}
    </>
  );
}
