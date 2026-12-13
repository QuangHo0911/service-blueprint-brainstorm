import React from "react";
import { createRoot } from "react-dom/client";
import "./styles/blueprint.css";
import { App } from "./App";
import type { BlueprintPayload } from "./lib/types";

const fallbackPayload: BlueprintPayload = {
  defaultLang: "en",
  locales: {
    en: {
      title: "Service Blueprint",
      businessModel: "Service Model",
      location: "Location",
      actors: [],
      stages: [],
      inventoryCatalog: [],
      failPoints: [],
    },
  },
};

const rootEl = document.getElementById("root");
if (rootEl) {
  const payload = window.__BLUEPRINT_PAYLOAD__ || fallbackPayload;
  createRoot(rootEl).render(
    <React.StrictMode>
      <App payload={payload} />
    </React.StrictMode>,
  );
}
