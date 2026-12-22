import React from "react";
import ReactDOM from "react-dom/client";
import "./styles.css";
import { ApplicationRoot } from "./ApplicationRoot";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ApplicationRoot />
  </React.StrictMode>,
);
