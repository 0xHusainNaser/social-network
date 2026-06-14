import React, { useEffect, useState } from "react";
import { API } from "../../api/general";
import ShowLogs from "./logs/ShowLogs";
import ShowMaintenance from "./maintenance/ShowMaintenance";
import ShowConfig from "./config/ShowConfig";
import UsersSVGs from "./users/UsersSVGs";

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
    <>
      <div>Dashboard</div>
      <div>
        <div>
          Users ((total users & Gender) & Previlege & Age)
          <UsersSVGs />
        </div>
        <div>
          <ShowLogs />
        </div>
      </div>
      <div className="red-box">
        <ShowMaintenance sync={sync} syncValue={syncValue} isOwner={isOwner} />
        <ShowConfig sync={sync} syncValue={syncValue} />
      </div>
    </>
  );
};

export default Dashboard;
