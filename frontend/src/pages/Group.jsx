import React, { useEffect, useState } from "react";
import { API } from "../api/general";
import { useParams } from "react-router-dom";
import GroupMembers from "../components/GroupMembers";
import GroupPosts from "../components/GroupPosts";
import GroupChats from "../components/GroupChats";

const Group = () => {
  const [group, setGroup] = useState({});
  const [tab, setTab] = useState("chat");
  const groupId = Number(useParams().id) || 0;
  useEffect(() => {
    const asyncEffect = async () => {
      const data = (await API("/groups", "PUT", { groupId })).Groups;
      setGroup(data);
    };
    asyncEffect();
  }, []);

  const currentTab = () => {
    switch (tab) {
      default:
      case "chat":
        return <GroupChats groupId={groupId} />;
        break;
      case "posts":
        return <GroupPosts groupId={groupId} />;
        break;
      case "events":
        break;
      case "members":
        return <GroupMembers groupId={groupId} />;
        break;
    }
  };

  return (
    <>
      <div>Group</div>
      <div className="group-container red-box">
        <div className="group-title">
          <p>{group.title}</p>
          <pre>{group.description}</pre>
        </div>
        <div className="group-tabs">
          <button onClick={() => setTab("chat")}>Chat</button>
          <button onClick={() => setTab("posts")}>Posts</button>
          <button onClick={() => setTab("events")}>Events</button>
          <button onClick={() => setTab("members")}>Members</button>
        </div>
        <div className="group-content">{currentTab()}</div>
      </div>
    </>
  );
};

export default Group;
