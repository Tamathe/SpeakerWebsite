import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App";
import { observeWebVitals } from "./analytics";
import "./styles.css";

const root = document.getElementById("root");
if (!root) throw new Error("Application root is missing.");

const application = (
  <StrictMode>
    <App path={window.location.pathname} />
  </StrictMode>
);

if (root.hasChildNodes()) {
  hydrateRoot(root, application);
} else {
  createRoot(root).render(application);
}

void observeWebVitals();
