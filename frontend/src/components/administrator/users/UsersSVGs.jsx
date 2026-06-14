import React, { useEffect, useState } from "react";
import { API } from "../../../api/general";
import { GetAge } from "../../../utils/administrator/funcs";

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
  const totalUsers = usersGender?.length;
  const gendersCount = usersGender?.reduce((acc, val) => {
    acc[val] = (acc[val] || 0) + 1;
    return acc;
  }, {});
  const malePercantage = (gendersCount?.male / totalUsers) * 100 || 0;
  const femalePercantage = (gendersCount?.female / totalUsers) * 100 || 0;
  return (
    <div>
      <p>Total Users: {totalUsers}</p>
      <p>
        {malePercantage}% male || {femalePercantage}% female
      </p>
    </div>
  );
};

const PrevilegeChart = ({ usersRole }) => {
  // console.log("roles:", usersRole);
  const previlegeCount = usersRole?.reduce((acc, val) => {
    acc[val] = (acc[val] || 0) + 1;
    return acc;
  }, {});
  console.log("prev:",previlegeCount);
  
  const pCountArray = previlegeCount && Object.entries(previlegeCount);
  return (
    <div style={{ display: "flex", gap: "20px" }}>
      {pCountArray &&
        pCountArray.map(([role, count]) => (
          <p>
            {role}: {count}
          </p>
        ))}
    </div>
  );
};

const AgesChart = ({ usersAge }) => {
  // console.log("ages:", usersAge);
  const conv = usersAge?.map((date) => GetAge(date));

  const ageCount = conv?.reduce((acc, val) => {
    acc[val] = (acc[val] || 0) + 1;
    return acc;
  }, {});

  const aCountArray = ageCount && Object.entries(ageCount);

  return (
    <div style={{ display: "flex", gap: "20px" }}>
      {aCountArray &&
        aCountArray.map(([age, count]) => (
          <>
            <pre>
              {age}: {count}
            </pre>
          </>
        ))}
    </div>
  );
};

export default UsersSVGs;
