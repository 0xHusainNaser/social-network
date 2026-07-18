import React, { useEffect, useState } from "react";
import { API } from "../../api/general";
import ShowLogs from "./logs/ShowLogs";
import ShowMaintenance from "./maintenance/ShowMaintenance";
import ShowConfig from "./config/ShowConfig";
import UsersSVGs, { AgesChart } from "./users/UsersSVGs";
import "./css/Dashboard.css";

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
    <div className="dashboard-container">
      <div className="dashboard-left">
        <UsersSVGs />
        <ShowLogs />
      </div>

      <div className="dashboard-right">
        <ShowMaintenance sync={sync} syncValue={syncValue} isOwner={isOwner} />
        <div className="age-chart-row">
          <AgesChart usersAge={users?.map((u) => u.DateOfBirth)} />
        </div>
        {/* <ShowConfig sync={sync} syncValue={syncValue} /> */}
      </div>
    </div>
  );
};

export default Dashboard;
