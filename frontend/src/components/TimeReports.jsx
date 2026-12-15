import React, { useMemo, useState } from "react";
import { minutesOf, duration, decimalHours } from "../utils/duration.js";
import YearSelect from "./YearSelect.jsx";
import { currentWeek, weekCount, weeksOfYear } from "../utils/weeks.js";
import useList from "../hooks/useList.js";

function CourseRow({
  course,
  consultant,
  monday,
  revision,
  value,
  onChange,
}) {
  const { data, error, retry } = useList(
    `/api/kurser/${course.id}/tidrapporter`,
    revision,
  );
  const id = "hours-" + course.id;
  const reported = data?.reduce(
    (total, row) =>
      row.konsultId === consultant && row.veckostart === monday
        ? total + row.timmar
        : total,
    0,
  );
  const minutes = minutesOf(value);
  const remaining = Math.round(course.kvar * 60) - (minutes ?? 0);
  const invalidHours = minutesOf({ hours: value.hours }) === null;
  const invalidMinutes = minutesOf({ minutes: value.minutes }) === null;
  const full = remaining <= 0;
  const near = remaining <= course.avtaladeTimmar * 60 * 0.2;
  return (
    <div
      className="week-line"
      data-level={full ? "full" : near ? "near" : "normal"}
    >
      <div>
        <label htmlFor={id}>{course.namn}</label>
        {consultant &&
          (error ? (
            <button type="button" className="link" onClick={retry}>
              Hämta rapporter igen
            </button>
          ) : (
            <small>
              {data
                ? "Denna vecka · " + duration(Math.round(reported * 60))
                : "Hämtar rapporter…"}
            </small>
          ))}
      </div>
      <div className="time-pair">
        <label>
          <span>Timmar</span>
          <input
            disabled={!consultant}
            id={id}
            aria-label={course.namn + " timmar"}
            aria-invalid={invalidHours}
            inputMode="numeric"
            placeholder="0"
            value={value.hours ?? ""}
            onChange={(e) => onChange({ ...value, hours: e.target.value })}
          />
        </label>
        <label>
          <span>Minuter</span>
          <input
            disabled={!consultant}
            aria-label={course.namn + " minuter"}
            aria-invalid={invalidMinutes}
            inputMode="numeric"
            placeholder="0"
            value={value.minutes ?? ""}
            onChange={(e) => onChange({ ...value, minutes: e.target.value })}
          />
        </label>
        {minutes === null && (
          <small role="alert">
            {invalidHours
              ? "Ange hela timmar med högst åtta siffror."
              : "Ange hela minuter mellan 0 och 59."}
          </small>
        )}
      </div>
      {minutes === null ? (
        <div>—</div>
      ) : (
        <div>
          <strong>
            {duration(Math.abs(remaining))} {remaining < 0 ? "över" : "kvar"}
          </strong>
          <small>
            {remaining < 0
              ? "Överskriden"
              : full
                ? "Förbrukad"
                : near
                  ? "Nästan slut"
                  : "Inom ramen"}
          </small>
        </div>
      )}
    </div>
  );
}

export default function TimeReports({
  assignment,
  courses,
  onSaved,
  revision,
  setSaving,
  refreshing,
}) {
  const [{ year, number: weekNumber }, setWeek] = useState(currentWeek);
  const weeks = useMemo(() => weeksOfYear(year), [year]);
  const monday = weeks[weekNumber - 1].monday;
  const { data, error, retry } = useList("/api/konsulter");
  const [consultant, setConsultant] = useState("");
  const [drafts, setDrafts] = useState({});
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [failure, setFailure] = useState("");
  const key = consultant + "/" + monday;
  const draft = drafts[key] || {};
  const entries = courses.map(({ id }) => ({
    kursId: id,
    minutes: minutesOf(draft[id]),
  }));
  const invalid = entries.some((row) => row.minutes === null);
  const total = entries.reduce((sum, row) => sum + (row.minutes ?? 0), 0);

  async function save(event) {
    event.preventDefault();
    if (invalid || !total || pending || !consultant) return;
    const rows = entries
      .filter((row) => row.minutes > 0)
      .map(({ kursId, minutes }) => ({
        kursId,
        timmar: decimalHours(minutes),
      }));
    setSaving(true);
    setPending(true);
    setFailure("");
    setMessage("");
    try {
      const response = await fetch(
        `/api/uppdrag/${assignment.id}/veckorapporter`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            konsultId: consultant,
            veckostart: monday,
            rader: rows,
          }),
        },
      );
      if (response.status === 400) {
        const problem = await response.json();
        setFailure(
          typeof problem === "string"
            ? problem
            : "Kontrollera uppgifterna och försök igen.",
        );
        return;
      }
      if (!response.ok) throw new Error();
      const person = data.find((item) => item.id === consultant);
      setMessage(
        `Sparat för ${person.namn} · vecka ${weekNumber}, ${year} · ${duration(total)}.`,
      );
      setDrafts({ ...drafts, [key]: {} });
      onSaved();
    } catch {
      setFailure(
        "Kunde inte bekräfta att veckan sparades. Kontrollera rapporterna i översikten innan du försöker igen.",
      );
    } finally {
      setSaving(false);
      setPending(false);
    }
  }

  if (error)
    return (
      <p role="alert">
        Kunde inte hämta konsulter. <button onClick={retry}>Försök igen</button>
      </p>
    );
  if (!data) return <p role="status">Hämtar konsulter…</p>;
  return (
    <form
      onSubmit={save}
      onChange={() => {
        setMessage("");
        setFailure("");
      }}
    >
      <fieldset disabled={pending || refreshing}>
        <div className="period">
          <label>
            Konsult
            <select
              required
              value={consultant}
              onChange={(e) => setConsultant(e.target.value)}
            >
              <option value="" disabled>
                Välj konsult
              </option>
              {data.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.namn}
                </option>
              ))}
            </select>
          </label>
          <YearSelect
            year={year}
            onChange={(next) =>
              setWeek({
                year: next,
                number: Math.min(weekNumber, weekCount(next)),
              })
            }
          />
          <label className="week-picker">
            Vecka
            <select
              value={weekNumber}
              onChange={(e) =>
                setWeek({ year, number: Number(e.target.value) })
              }
            >
              {weeks.map((week, index) => (
                <option key={week.monday} value={index + 1}>
                  {week.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="week-line headings">
          <span>Kurs</span>
          <div className="time-pair">
            <span>Timmar</span>
            <span>Minuter</span>
          </div>
          <span>Efteråt</span>
        </div>
        {courses.map((course) => (
          <CourseRow
            key={course.id}
            course={course}
            consultant={consultant}
            monday={monday}
            revision={revision}
            value={draft[course.id] ?? {}}
            onChange={(value) =>
              setDrafts({ ...drafts, [key]: { ...draft, [course.id]: value } })
            }
          />
        ))}
        <div className="row actions">
          <strong aria-live="polite">
            Totalt att lägga till · {invalid ? "—" : duration(total)}
          </strong>
          <button disabled={invalid || !total || !consultant} type="submit">
            {pending ? "Sparar…" : "Spara veckan"}
          </button>
        </div>
      </fieldset>
      {message && <p role="status">{message}</p>}
      {failure && <p role="alert">{failure}</p>}
    </form>
  );
}
