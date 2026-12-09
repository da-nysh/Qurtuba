import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import PublicCatalog from "./PublicCatalog.jsx";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {window.location.hostname === "library.qurtaba.rewaya-edu.site" || window.location.pathname === "/search"
      ? <PublicCatalog />
      : <App />}
  </React.StrictMode>,
);
