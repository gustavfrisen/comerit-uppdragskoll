import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

const messages = {
  loading: "Kontrollerar anslutningen…",
  connected: "Databasen är ansluten",
  unavailable: "Databasen är inte tillgänglig",
  error: "Kunde inte hämta databasstatus"
};

function DatabaseStatus() {
  const [status, setStatus] = useState("loading");

  async function checkStatus() {
    setStatus("loading");
    try {
      const response = await fetch("/api/status", { cache: "no-store" });
      const data = await response.json();
      if (response.ok && data.database === "connected") {
        setStatus("connected");
      } else if (response.status === 503 && data.database === "unavailable") {
        setStatus("unavailable");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  useEffect(() => { checkStatus(); }, []);

  return (
    <>
      <header>Comerit <strong>Uppdragskoll</strong></header>
      <main>
        <h1>Databasstatus</h1>
        <section>
          <h2>PostgreSQL</h2>
          <p role="status" data-state={status}>{messages[status]}</p>
          <button onClick={checkStatus} disabled={status === "loading"}>Kontrollera igen</button>
        </section>
      </main>
    </>
  );
}

createRoot(document.getElementById("root")).render(<DatabaseStatus />);
