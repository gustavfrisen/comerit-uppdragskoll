import React, { useState } from "react";
import CourseList from "./CourseList.jsx";
import { money, number } from "../utils/format.js";

export default function AssignmentList({
  assignments,
  page,
  navigate,
  revision,
  ...props
}) {
  const { data, error, retry } = assignments;
  const [assignmentId, setAssignmentId] = useState("");
  if (error)
    return (
      <p role="alert">
        Kunde inte hämta uppdragen. <button onClick={retry}>Försök igen</button>
      </p>
    );
  if (!data) return <p role="status">Hämtar uppdrag…</p>;
  if (!data.length) return <p>Det finns inga uppdrag ännu.</p>;

  const selected = assignmentId || data[0].id;
  const weekly = page === "Veckorapport";
  return (
    <>
      {weekly && data.length > 1 && (
        <label>
          Uppdrag
          <select
            value={selected}
            onChange={(e) => setAssignmentId(e.target.value)}
          >
            {data.map((item) => (
              <option key={item.id} value={item.id}>
                {item.namn}
              </option>
            ))}
          </select>
        </label>
      )}
      {data.map((item) => {
        function report() {
          setAssignmentId(item.id);
          navigate("Veckorapport");
        }
        return (
          <section key={item.id} hidden={weekly && selected !== item.id}>
            <small>{item.namn}</small>
            <h1>{weekly ? "Veckorapport" : "Översikt"}</h1>
            <div className={weekly ? undefined : "overview"}>
              {!weekly && (
                <dl className="summary">
                  <div>
                    <dt>
                      {item.kvar < 0 ? "Överskriden tid" : "Återstående tid"}
                    </dt>
                    <dd>{number(Math.abs(item.kvar))} h</dd>
                  </div>
                  <div>
                    <dt>Använd tid</dt>
                    <dd>{number(item.anvanda)} h</dd>
                  </div>
                  <div>
                    <dt>Avtalad tid</dt>
                    <dd>{number(item.avtaladeTimmar)} h</dd>
                  </div>
                  <div>
                    <dt>Avtalat belopp</dt>
                    <dd>{money(item.avtalatBelopp)}</dd>
                  </div>
                </dl>
              )}
              <CourseList
                assignment={item}
                revision={revision}
                weekly={weekly && selected === item.id}
                {...props}
              />
              {!weekly && (
                <div className="overview-actions">
                  <button onClick={report}>Rapportera tid</button>
                </div>
              )}
            </div>
          </section>
        );
      })}
    </>
  );
}
