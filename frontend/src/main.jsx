import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App.jsx";
import Global from "./components/GlobalContext.jsx";
import Middleware from "./components/Middleware.jsx";

//!groups
//! must to add confirm modal when block user

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <Middleware>
        <Global>
          <App />
        </Global>
      </Middleware>
    </BrowserRouter>
  </StrictMode>,
);
