import React, { useEffect, useState } from "react";
import { API } from "../api/general";
import GroupCard from "../components/GroupCard";
import "./css/Groups.css";

const Groups = () => {
  const [groups, setGroups] = useState([]);
  useEffect(() => {
    const asyncEffect = async () => {
      const data = (await API("/groups")).Groups;
      setGroups(data);
    };
    asyncEffect();
  }, []);
  //   console.log("groups:",groups);

  return (
    <>
      <div>Groups</div>
      <div className="groups-ribbon red-box">
        {groups.map((group) => (
          <GroupCard data={group} key={group.groupId} />
        ))}
      </div>
    </>
  );
};

export default Groups;
