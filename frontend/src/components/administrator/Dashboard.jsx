import React, { useEffect, useState } from "react";
import { API } from "../../api/general";
import ShowLogs from "./logs/ShowLogs";
import ShowMaintenance from "./maintenance/ShowMaintenance";
import ShowConfig from "./config/ShowConfig";

const Dashboard = () => {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const asyncEffect = async () => {
      const data = (await API("/admin/users"))["Admin-Users"].users;
      setUsers(data);
    };
    asyncEffect();
  }, []);

  return (
    <>
      <div>Dashboard</div>
      <div>
        <div>Users ((total users & Gender) & Previlege & Age)</div>
        <div>
          <ShowLogs />
        </div>
      </div>
      <div className="red-box">
        <ShowMaintenance />
        <ShowConfig />
      </div>
    </>
  );
};

export default Dashboard;
