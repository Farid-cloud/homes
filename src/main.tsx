import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/ysabeau/wght.css";
import "@fontsource-variable/hanken-grotesk/wght.css";
import "./styles/tokens.css";
import "./styles/app.css";
import { App } from "./App";
import { applySettings } from "./config/site";
import { bootSettings } from "./data/propertyRepository";

if (bootSettings) applySettings(bootSettings);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
