import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App.jsx";
import Global from "./components/GlobalContext.jsx";
import Middleware from "./components/Middleware.jsx";

//! HIGHER ORDER TASKS:
//! add a way to create a group
//! do reports page
//! do group chats
//! do group posts
//! do group events

//! LOWER ORDER TASKS:
//! do blocks
//! do editable messages
//! do deletable messages

//? PREFERABLE/SUGGESTION TASKS:
//? start the scroll at the bottom in dms
//? improve dragging bans; make em stick.
//? improve profile loading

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
