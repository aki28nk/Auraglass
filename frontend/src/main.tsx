import React from "react";
import { createRoot } from "react-dom/client";
import AppRoot from "./app/App";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/modules.css";

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AppRoot />
  </React.StrictMode>
);
