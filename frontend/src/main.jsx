import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App.jsx";
import Global from "./components/GlobalContext.jsx";
import Middleware from "./components/Middleware.jsx";

//* must to add confirm modal when block user
//!groups
//!must to make admins can delete comments
//!in group invite list complete when user already invited to can cancle invite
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
