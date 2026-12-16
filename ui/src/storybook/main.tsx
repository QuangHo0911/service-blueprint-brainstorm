import React from "react";
import { createRoot } from "react-dom/client";
import "../styles/blueprint.css";
import { StorybookApp } from "./StorybookApp";

const rootEl = document.getElementById("root");
if (rootEl) {
  createRoot(rootEl).render(
    <React.StrictMode>
      <StorybookApp />
    </React.StrictMode>,
  );
}
