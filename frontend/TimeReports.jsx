import React, { useEffect, useState } from "react";

import { date, hours as formatHours, number } from "./format.js";

async function getList(url) {
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error("Hämtningen misslyckades.");
  return response.json();
}

function getMondayOfWeek(value) {
  const [year, week] = value.split("-W").map(Number);
  // ISO-vecka 1 innehåller alltid den 4 januari.
  const monday = new Date(Date.UTC(year, 0, 4));
  // Räkna från måndagen i vecka 1. UTC ger samma datum i alla tidszoner.
  const daysSinceMonday = (monday.getUTCDay() + 6) % 7;
  const daysUntilSelectedWeek = (week - 1) * 7;
  monday.setUTCDate(4 - daysSinceMonday + daysUntilSelectedWeek);
  return monday.toISOString().slice(0, 10);
}

export default function TimeReports({ course, onSaved }) {
  const url = `/api/kurser/${course.id}/tidrapporter`;
  const [consultants, setConsultants] = useState([]);
  const [reports, setReports] = useState([]);
  const [loadState, setLoadState] = useState("loading");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function loadTimeReports() {
    setLoadState("loading");
    try {
      const [people, rows] = await Promise.all([
        getList("/api/konsulter"),
        getList(url),
      ]);
      setConsultants(people);
      setReports(rows);
      setLoadState("ready");
    } catch {
      setLoadState("error");
    }
  }

  useEffect(() => {
    loadTimeReports();
  }, [url]);

  async function saveTimeReport(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const { consultant, week, hours } = form.elements;
    const konsultNamn = consultant.selectedOptions[0].text;
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          konsultId: consultant.value,
          veckostart: getMondayOfWeek(week.value),
          timmar: hours.valueAsNumber,
        }),
      });
      if (!response.ok) {
        setMessage(
          response.status === 400
            ? await response.json()
            : "Kunde inte spara tidrapporten.",
        );
        return;
      }
      const report = await response.json();
      // POST-svaret innehåller konsultens id. Namnet för den nya raden finns i formuläret.
      setReports((previous) => [{ ...report, konsultNamn }, ...previous]);
      hours.value = "";
      setMessage(
        `Sparat för ${konsultNamn} · ${formatHours(report.timmar)} på ${course.namn}, veckan som börjar ${date(report.veckostart)}.`,
      );
      onSaved();
    } catch {
      setMessage(
        "Kunde inte bekräfta att rapporten sparades. Ladda om och kontrollera listan.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loadState === "loading") return <p role="status">Hämtar tidrapporter…</p>;
  if (loadState === "error")
    return (
      <div>
        <p role="alert">Kunde inte hämta tidrapporteringen.</p>
        <button onClick={loadTimeReports}>Försök igen</button>
      </div>
    );

  return (
    <>
      <form onSubmit={saveTimeReport}>
        <fieldset disabled={saving}>
          <label>
            Konsult
            <select name="consultant" required defaultValue="">
              <option value="" disabled>
                Välj konsult
              </option>
              {consultants.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.namn}
                </option>
              ))}
            </select>
          </label>
          <label>
            Vecka
            <input
              name="week"
              type="week"
              required
              placeholder="2026-W49"
              pattern="[0-9]{4}-W(0[1-9]|[1-4][0-9]|5[0-3])"
            />
          </label>
          <label>
            Timmar
            <input
              name="hours"
              type="number"
              min="0.01"
              max="99999999.99"
              step="0.01"
              required
            />
          </label>
          <button type="submit">
            {saving ? "Sparar…" : "Spara tidrapport"}
          </button>
        </fieldset>
      </form>
      <p role="status">{message}</p>
      <h3>Tidrapporter för {course.namn}</h3>
      {reports.length === 0 ? (
        <p>Inga tidrapporter ännu.</p>
      ) : (
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Konsult</th>
                <th>Veckans måndag</th>
                <th>Timmar</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((row) => (
                <tr key={row.id}>
                  <td>{row.konsultNamn}</td>
                  <td>{date(row.veckostart)}</td>
                  <td>{number(row.timmar)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
