import React, { useEffect, useState } from "react";
import "./css/inviteList.css";
import { API } from "../api/general.js";
import { createPortal } from "react-dom";
import { Plus, X, Search } from "lucide-react";

//! GROUP NOTIFICATION to change the icon from send invite into sent

const getNotifications = async (groupId) => {
  const data =
    (await API("/notifications", "PUT", { groupId }))?.Notifications?.sent ??
    [];

  return data.map((notification) => ({
    userId: String(notification.receiverId),
    nId: notification.notificationId,
  }));
};

const InviteList = ({ groupId, groupMembers, offSwitch }) => {
  const [username, setUsername] = useState("");
  const [allUsers, setAllUsers] = useState({});
  const [sent, setSent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(null);
  useEffect(() => {
    const asyncEffect = async () => {
      try {
        const data = (await API("/users")).Users;
        groupMembers?.forEach((member) => {
          delete data[member.userId];
        });
        setAllUsers(data);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };
    asyncEffect();
  }, [groupMembers]);
  useEffect(() => {
    const asyncEffect = async () => {
      const data = await getNotifications(groupId);
      setSent(data);
    };
    asyncEffect();
  }, [groupId]);

  const users = Object.entries(allUsers);
  const handleChange = (event) => {
    setUsername(event.target.value);
  };
  const filteredUsers = users.filter(([id, user]) =>
    user.toLowerCase().startsWith(username.toLowerCase()),
  );

  const sendInvite = async (id) => {
    setSending(id);
    const notification = sent.find((item) => item.userId === String(id));
    try {
      if (notification) {
        await API("/notifications", "DELETE", {
          notificationId: notification.nId,
        });
      } else {
        await API("/members", "POST", {
          groupId,
          userId: Number(id),
        });
      }
      setSent(await getNotifications(groupId));
    } catch (error) {
      console.error(error);
    } finally {
      setSending(null);
    }
  };
  const invitedUsers = new Set(sent.map((item) => item.userId));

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
        {loading ? (
          <div className="invite-empty">Loading users...</div>
        ) : filteredUsers.length > 0 ? (
          filteredUsers.map(([id, user]) => {
            const invited = invitedUsers.has(String(id));
            return (
              <div className="invite-user-row" key={id}>
                <span>{user}</span>
                <button
                  id={id}
                  className={`${invited ? "invited-btn" : "invite-btn"} ${
                    sending === id ? "loading-btn" : ""
                  }`}
                  disabled={sending === id}
                  onClick={() => sendInvite(id)}
                >
                  {invited ? <X /> : <Plus />}
                </button>
              </div>
            );
          })
        ) : (
          <div className="invite-empty">No users available to invite</div>
        )}
      </div>
    </div>,
    document.getElementById("modal-root"),
  );
};

export default InviteList;
