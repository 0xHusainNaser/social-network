import React, { useEffect, useState } from "react";
import { ExpectedUsers } from "../utils/test.js"; //! THIS MUST CHANGE TO REAL USERS
import "./css/inviteList.css";
import { API } from "../api/general.js";

const InviteList = ({ groupId }) => {
  const [username, setUsername] = useState("");
  const users = Object.entries(ExpectedUsers);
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
