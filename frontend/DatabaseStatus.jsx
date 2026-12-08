import React, { useEffect, useState } from "react";

const messages = {
  loading: "Kontrollerar anslutningen…",
  connected: "Databasen är ansluten",
  unavailable: "Databasen är inte tillgänglig",
  error: "Kunde inte hämta databasstatus",
};

export default function DatabaseStatus() {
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

  useEffect(() => {
    checkStatus();
  }, []);

  return (
    <section>
      <h2>Databasstatus</h2>
      <p role="status" data-state={status}>
        {messages[status]}
      </p>
      <button onClick={checkStatus} disabled={status === "loading"}>
        Kontrollera igen
      </button>
    </section>
  );
}
