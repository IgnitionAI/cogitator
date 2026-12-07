import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import AuthGate from "./AuthGate";
import { installViewportVars } from "./pwa";
import "./styles.css";
import "./chat.css";
import "./shell.css";

installViewportVars();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AuthGate />
  </StrictMode>,
);
