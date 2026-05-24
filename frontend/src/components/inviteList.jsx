import React, { useEffect, useState } from "react";
import "./css/inviteList.css";
import { API } from "../api/general.js";

const InviteList = ({ groupId, groupMembers }) => {
  const [username, setUsername] = useState("");
  const [allUsers, setAllUsers] = useState({});
  useEffect(() => {
    const asyncEffect = async () => {
      const data = (await API("/users")).Users;
      console.log(groupMembers);
      groupMembers?.forEach((member) => {
        delete data[member.userId];
      });
      setAllUsers(data);
    };
    asyncEffect();
  }, []);
  const users = Object.entries(allUsers);
  const handleChange = (event) => {
    setUsername(event.target.value);
  };
  const filteredUsers = users.filter(([id, user]) => user.startsWith(username));

  const sendInvite = async (event) => {
    const res = await API("/members", "POST", {
      groupId,
      userId: Number(event.target.id),
    });
  };

  return (
    <>
      <div className="listPopup">
        <input type="text" value={username} onChange={handleChange} />
        {filteredUsers.map(([id, user]) => (
          <div key={id}>
            {user}{" "}
            <button id={id} onClick={sendInvite}>
              +
            </button>
          </div>
        ))}
      </div>
    </>
  );
};

export default InviteList;
