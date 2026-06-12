import React, { useEffect, useState } from "react";
import { API } from "../api/general";
import GroupCard from "../components/GroupCard";
import "./css/Groups.css";
import CreateGroup from "../components/CreateGroup";

const Groups = () => {
  const [exploreGroups, setExploreGroups] = useState([]);
  const [myGroups, setMyGroups] = useState([]);
  const [create, setCreate] = useState(false);
  useEffect(() => {
    const asyncEffect = async () => {
      const memberships = (await API("/members", "PUT")).GroupMembers;
      const temp = await Promise.all(
        memberships.map(async (g) => {
          const data = (await API("/groups", "PUT", { groupId: g.groupId }))
            .Groups;
          return { id: g.groupId, title: data.title, desc: data.description };
        }),
      );
      setMyGroups(temp);
      const data = (await API("/groups")).Groups;
      setExploreGroups(
        data.filter(
          (group) => !temp.some((myGroup) => myGroup.id === group.groupId),
        ),
      );
    };
    asyncEffect();
  }, []);
  // console.log("groups:", exploreGroups);
  // console.log("my Groups:", myGroups);

  return (
    <>
      <div>Groups</div>
      <button title="Create Group" onClick={() => setCreate(!create)}>
        +
      </button>
      <div className="create=group">
        {create && <CreateGroup setGroups={setMyGroups} />}
      </div>
      <div className="groups-ribbon red-box">
        <p>Explore</p>
        {exploreGroups.map((group) => (
          <GroupCard data={group} key={group.groupId} />
        ))}
      </div>
      <div className="groups-ribbon red-box">
        <p>My Groups</p>
        {myGroups.map((group) => (
          <GroupCard data={group} key={group.id} mine={true} />
        ))}
      </div>
    </>
  );
};

export default Groups;
