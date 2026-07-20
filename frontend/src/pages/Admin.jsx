import React, { useEffect, useState } from "react";
import ShowReports from "../components/administrator/reports/ShowReports";
import Dashboard from "../components/administrator/Dashboard";
import ControlUsers from "../components/administrator/users/ControlUsers";
import "./css/Admin.css";
import { useNavigate } from "react-router-dom";

const Admin = ({ me }) => {
  const [tab, setTab] = useState("dashboard");
  const navigate = useNavigate();

  useEffect(() => {
    if (me.Role === "user") {
      navigate("*");
    }
  }, [me.Role, navigate]);

  if (me.Role === "user") {
    return null;
  }

  const currentTab = () => {
    switch (tab) {
      case "dashboard":
        return <Dashboard />;
      case "users":
        return <ControlUsers me={me} />;
      case "reports":
        return <ShowReports />;
      default:
        return <></>;
    }
  };

  return (
    <>
      <div className="admin-tabs">
        <button
          className={tab === "dashboard" ? "active" : ""}
          onClick={() => setTab("dashboard")}
        >
          Dashboard
        </button>
        <button
          className={tab === "users" ? "active" : ""}
          onClick={() => setTab("users")}
        >
          Users
        </button>
        <button
          className={tab === "reports" ? "active" : ""}
          onClick={() => setTab("reports")}
        >
          Reports
        </button>
      </div>
      {currentTab()}
    </>
  );
};

export default Admin;
