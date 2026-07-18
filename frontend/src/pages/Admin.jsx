import React, { useState } from "react";
import ShowReports from "../components/administrator/reports/ShowReports";
import Dashboard from "../components/administrator/Dashboard";
import ControlUsers from "../components/administrator/users/ControlUsers";
import './css/Admin.css'

const Admin = () => {
  const [tab, setTab] = useState("dashboard");
  const currentTab = () => {
    switch (tab) {
      case "dashboard":
        return <Dashboard />;
      case "users":
        return <ControlUsers />;
      case "reports":
        return (
            <ShowReports />
        
        );
      default:
        return <></>;
    }
  };

  return (
    <>
      <div className="admin-tabs" style={{ display: "flex" }}>
        <button className={tab === "dashboard" ? "active" : ""} onClick={() => setTab("dashboard")}>Dashboard</button>
        <button className={tab === "users" ? "active" : ""}onClick={() => setTab("users")}>Users</button>
        <button className={tab === "reports" ? "active" : ""}onClick={() => setTab("reports")}>Reports</button>
      </div>{currentTab()}
    </>
  );
};

export default Admin;
