import React, { useState } from "react";
import ShowReports from "../components/administrator/reports/ShowReports";
import Dashboard from "../components/administrator/Dashboard";
import ControlUsers from "../components/administrator/users/ControlUsers";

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
          <div>
            <ShowReports />
          </div>
        );
      default:
        return <></>;
    }
  };

  return (
    <>
      <div style={{ display: "flex" }}>
        <button onClick={() => setTab("dashboard")}>Dashboard</button>
        <button onClick={() => setTab("users")}>Users</button>
        <button onClick={() => setTab("reports")}>Reports</button>
      </div>
      {currentTab()}
    </>
  );
};

export default Admin;
