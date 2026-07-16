import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App.jsx";
import Global from "./components/GlobalContext.jsx";
import Middleware from "./components/Middleware.jsx";
import { ErrorProvider } from "./components/ErrorContext.jsx";

//* groups
//* must to add confirm modal when block user
//* in group invite list complete when user already invited to can cancle invite
//* must to make admins can delete comments
//* get real avatar on control users
//* add delete button to delete user in control user
//! create tabel on report page
//! show users avatar in search
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <Middleware>
        <Global>
          <ErrorProvider>
            <App />
          </ErrorProvider>
        </Global>
      </Middleware>
    </BrowserRouter>
  </StrictMode>,
);
