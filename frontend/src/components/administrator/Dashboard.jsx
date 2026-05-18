import React, { useEffect, useState } from "react";
import { API } from "../../api/general";

const Dashboard = () => {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const asyncEffect = async () => {
      const data = (await API("/admin/users"))["Admin-Users"].users;
      // console.log("data:", data);
      setUsers(data);
    };
    asyncEffect();
  }, []);
  console.log(users);

  return (
    <>
      <div>Dashboard</div>
      <div>
        <div>Users ((total users & Gender) & Previlege & Age)</div>
        <div>Reports (last ~5)</div>
      </div>
      <div>Maintenance & Config</div>
    </>
  );
};

export default Dashboard;
