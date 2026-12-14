import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import AssignmentList from "./AssignmentList.jsx";
import DatabaseStatus from "./DatabaseStatus.jsx";
import Invoice from "./Invoice.jsx";
import "./style.css";

function App() {
  const [revision, setRevision] = useState(0);
  return (
    <>
      <header>
        Comerit <strong>Uppdragskoll</strong>
      </header>
      <main>
        <h1>Uppdrag</h1>
        <AssignmentList
          revision={revision}
          onSaved={() => setRevision((value) => value + 1)}
        />
        <Invoice revision={revision} />
      </main>
      <DatabaseStatus />
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);
