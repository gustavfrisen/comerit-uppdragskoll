import React, { useEffect, useState } from "react";
import TimeReports from "./TimeReports.jsx";

const number = new Intl.NumberFormat("sv-SE");

export default function CourseList({ assignmentId, onSaved }) {
  const [courses, setCourses] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  async function loadCourses() {
    try {
      const response = await fetch(`/api/uppdrag/${assignmentId}/kurser`, {
        cache: "no-store",
      });
      if (!response.ok) throw new Error();
      const list = await response.json();
      setCourses(list);
      setSelectedId((current) => current || list[0]?.id || "");
      setError(false);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCourses();
  }, [assignmentId]);
  if (error)
    return (
      <div role="alert">
        Kunde inte hämta kurserna.{" "}
        <button onClick={loadCourses}>Försök igen</button>
      </div>
    );
  if (loading) return <p>Hämtar kurser…</p>;
  const course = courses.find((item) => item.id === selectedId);
  if (!course) return <p>Inga kurser ännu.</p>;

  return (
    <div className="course">
      <label>
        Kurs
        <select
          value={selectedId}
          onChange={(event) => setSelectedId(event.target.value)}
        >
          {courses.map((item) => (
            <option key={item.id} value={item.id}>
              {item.namn}
            </option>
          ))}
        </select>
      </label>
      <h3>{course.namn}</h3>
      <dl>
        <div>
          <dt>Avtalad ram</dt>
          <dd>
            {number.format(course.avtaladeTimmar)} timmar ·{" "}
            {number.format(course.avtalatBelopp)} kr
          </dd>
        </div>
        <div>
          <dt>Använda timmar</dt>
          <dd>{number.format(course.anvanda)}</dd>
        </div>
        <div>
          <dt>Återstående timmar</dt>
          <dd>{number.format(course.kvar)}</dd>
        </div>
      </dl>
      {course.varning && (
        <p className="warning" role="status">
          {course.kvar < 0
            ? `Kursramen är överskriden med ${number.format(-course.kvar)} timmar.`
            : "Minst 80 procent av kursens timmar är använda."}
        </p>
      )}
      <TimeReports
        key={course.id}
        courseId={course.id}
        onSaved={() => {
          loadCourses();
          onSaved();
        }}
      />
    </div>
  );
}
