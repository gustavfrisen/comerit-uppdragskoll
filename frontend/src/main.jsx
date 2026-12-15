import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import AssignmentList from "./components/AssignmentList.jsx";
import DatabaseStatus from "./components/DatabaseStatus.jsx";
import Invoice from "./components/Invoice.jsx";
import useList from "./hooks/useList.js";
import "./style.css";

function App() {
  const [page, setPage] = useState("Översikt");
  const [revision, setRevision] = useState(0);
  const assignments = useList("/api/uppdrag", revision);
  const [saving, setSaving] = useState(false);
  const [invoiceOpened, setInvoiceOpened] = useState(false);

  function navigate(next) {
    setPage(next);
    if (next === "Fakturaunderlag") setInvoiceOpened(true);
    document.title = next + " · Comerit Uppdragskoll";
    window.scrollTo(0, 0);
  }

  return (
    <>
      <header>
        <div>
          Comerit <strong>Uppdragskoll</strong>
        </div>
        <nav aria-label="Huvudmeny">
          {["Översikt", "Veckorapport", "Fakturaunderlag"].map((name) => (
            <button
              key={name}
              disabled={saving}
              onClick={() => navigate(name)}
              aria-current={page === name ? "page" : undefined}
            >
              {name}
            </button>
          ))}
        </nav>
      </header>
      <main>
        <div hidden={page === "Fakturaunderlag"}>
          <AssignmentList
            assignments={assignments}
            page={page}
            navigate={navigate}
            revision={revision}
            setSaving={setSaving}
            onSaved={() => setRevision((n) => n + 1)}
          />
        </div>
        <div hidden={page !== "Fakturaunderlag"}>
          {invoiceOpened && (
            <Invoice revision={revision} assignments={assignments.data} />
          )}
        </div>
      </main>
      <DatabaseStatus />
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);
