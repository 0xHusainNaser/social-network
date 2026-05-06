import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App.jsx";
import Global from "./components/GlobalContext.jsx";

// add expiry for tokens
//
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <Global>
        <App />
      </Global>
    </BrowserRouter>
  </StrictMode>,
);
