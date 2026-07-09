import React, { useEffect, useState } from "react";
import "./css/inviteList.css";
import { API } from "../api/general.js";
import { createPortal } from "react-dom";
import { Plus, X, Search, CircleCheck } from "lucide-react";

//! GROUP NOTIFICATION to change the icon from send invite into sent

const InviteList = ({ groupId, groupMembers, offSwitch }) => {
  const [username, setUsername] = useState("");
  const [allUsers, setAllUsers] = useState({});
  const [sent, setSent] = useState(null);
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
  useEffect(() => {
    const asyncEffect = async () => {
      const data = (await API("/notifications", "PUT", { groupId }))
        .Notifications.sent;
      setSent(data.map((notification) => String(notification.receiverId)));
    };
    asyncEffect();
  }, []);
  console.log("invites:", sent);

  const users = Object.entries(allUsers);
  const handleChange = (event) => {
    setUsername(event.target.value);
  };
  const filteredUsers = users.filter(([id, user]) => user.startsWith(username));

  const sendInvite = async (id) => {
    try {
      const res = await API("/members", "POST", {
        groupId,
        userId: Number(id),
      });
      setSent((prev) => [...prev, id]);
    } catch (error) {}
  };

  return createPortal(
    <div className="modal-overlay">
      <div className="listPopup">
        <div className="listPopup-header">
          <h3>Invite Members</h3>
          <button className="close-btn" onClick={offSwitch}>
            <X />
          </button>
        </div>

        <div className="search-box">
          <Search className="search-icon" />

          <input
            type="text"
            placeholder="Search users..."
            value={username}
            onChange={handleChange}
          />
        </div>

        {filteredUsers.length > 0 ? (
          filteredUsers.map(([id, user]) => (
            <div className="invite-user-row" key={id}>
              <span>{user}</span>
              <button
                id={id}
                disabled={sent && sent.includes(id)}
                onClick={() => sendInvite(id)}
              >
                {sent && sent.includes(id) ? (
                  <CircleCheck size={24} />
                ) : (
                  <Plus />
                )}
              </button>
            </div>
          ))
        ) : (
          <div className="invite-empty">No users available to invite</div>
        )}
      </div>
    </div>,
    document.getElementById("modal-root"),
  );
};

export default InviteList;
