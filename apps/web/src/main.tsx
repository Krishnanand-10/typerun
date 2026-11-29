import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.js";
import { bootstrapWebArena } from "./bootstrap.js";
import "./styles.css";

const controller = bootstrapWebArena();
const rootEl = document.getElementById("root");

if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <App controller={controller} />
    </StrictMode>
  );
}
