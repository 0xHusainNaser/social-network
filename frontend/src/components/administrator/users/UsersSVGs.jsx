import React, { useEffect, useState } from "react";
import { API } from "../../../api/general";

const UsersSVGs = () => {
  const [users, setUsers] = useState(null);
  useEffect(() => {
    const asyncEffect = async () => {
      const data = (await API("/admin/users"))["Admin-Users"].users;
      setUsers(data);
    };
    asyncEffect();
  }, []);
  // console.log("users:", users);
  // if (!users) return;
  return (
    <>
      <div>
        <PopulationChart usersGender={users?.map((user) => user.Gender)} />
        <PrevilegeChart usersRole={users?.map((user) => user.Role)} />
        <AgesChart usersAge={users?.map((user) => user.DateOfBirth)} />
      </div>
    </>
  );
};

const PopulationChart = ({ usersGender }) => {
  console.log("genders:", usersGender);
  const totalUsers = usersGender?.length;
  // const maleCount = 
//   const counts = arr.reduce((acc, val) => {
//   acc[val] = (acc[val] || 0) + 1;
//   return acc;
// }, {});
  // const malePercantage = 
  return (
    <div>
      <p>Total Users: {totalUsers}</p>
    </div>
  );
};

const PrevilegeChart = ({ usersRole }) => {
  console.log("roles:", usersRole);

  return <div></div>;
};

const AgesChart = ({ usersAge }) => {
  console.log("ages:", usersAge);

  return <div></div>;
};

export default UsersSVGs;
