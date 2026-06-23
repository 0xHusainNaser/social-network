import React, { useEffect, useState } from "react";
import { API } from "../../api/general";
import ShowLogs from "./logs/ShowLogs";
import ShowMaintenance from "./maintenance/ShowMaintenance";
import ShowConfig from "./config/ShowConfig";
import "../administrator/css/Dashboard.css";

const Dashboard = () => {
  const [users, setUsers] = useState([]);
  const [syncValue, setSync] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const sync = () => {
    setSync(!syncValue);
  };
  useEffect(() => {
    const asyncEffect = async () => {
      const data = (await API("/admin/users"))["Admin-Users"].users;
      setUsers(data);
      const profileData = (await API("/profile")).Profile.Role;

      setIsOwner(profileData == "owner");
    };
    asyncEffect();
  }, []);

  return (
    <div className="dashboard-page">
      <h2 className="dashboard-title">Dashboard</h2>

      <section className="bottom-section">
        <ShowLogs />
        <div className="maintenance-config">
          <ShowMaintenance
            sync={sync}
            syncValue={syncValue}
            isOwner={isOwner}
          />
          <ShowConfig sync={sync} syncValue={syncValue} />
        </div>
      </section>
      
    </div>
  );
};

export default Dashboard;
