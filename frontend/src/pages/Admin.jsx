import React from "react";
import ShowReports from "../components/administrator/reports/ShowReports";
import Dashboard from "../components/administrator/Dashboard";
import ControlUsers from "../components/administrator/users/ControlUsers";

const Admin = () => {
  return (
    <main className="admin-page">
      <h1 className="admin-title">Admin</h1>
      <Dashboard />
      {/* <ControlUsers /> */}
      {/* <ShowReports /> */}
    </main>
  );
};

export default Admin;
