import React, { useEffect, useState } from "react";
import { API } from "../api/general";
import { useNavigate, useLocation } from "react-router-dom";

const DmsUsersList = ({ open, setOpen }) => {
  const [username, setUsername] = useState("");
  const [users, setUsers] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const [msg, setMsg] = useState([]);

  useEffect(() => {
    const asyncEffect = async () => {
      const data = (await API("/follows")).Follows;
      setUsers(data);
    };
    asyncEffect();
  }, []);

  const usersList = users
    ? [
        ...new Map([
          ...Object.entries(users?.followers || {}),
          ...Object.entries(users?.following || {}),
        ]).entries(),
      ]
    : [];

  useEffect(() => {
    if (!usersList.length) return;

    const asyncEffect = async () => {
      const data = await Promise.all(
        usersList.map(async ([id, username]) => {
          try {
            const response = (
              await API("/dms", "PUT", {
                userId: Number(id),
              })
            ).DirectMessages;

            const lastMessage =
              response && response.length > 0 ? response[0] : null;
            return {
              id: Number(id),
              username,
              body: lastMessage?.body || "No messages yet",
              createdAt: lastMessage?.createdAt || new Date().toISOString(),
            };
          } catch (error) {
            return {
              id: Number(id),
              username,
              body: "Error loading chat",
              createdAt: new Date().toISOString(),
            };
          }
        }),
      );
      setMsg(data);
    };

    asyncEffect();
  }, [users]);

  const filteredUsers = msg
    ? msg
        .filter((user) =>
          user.username.toLowerCase().startsWith(username.toLowerCase()),
        )
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )
    : [];
  const handleChange = (event) => {
    setUsername(event.target.value);
  };

  return (
    <div className={`dm-UsersList ${open ? "open" : ""}`}>
      <input type="text" value={username} onChange={handleChange} />
      {filteredUsers.map((user) => (
        <div
          onClick={() => {navigate(`/dms/${user.id}`); setOpen(true);}}

          key={user.id}
          id={location.pathname === `/dms/${user.id}` ? "active-dm-user" : ""}
        >
          <p>@{user.username}</p>
          <p>{user.body}</p>
          <p>{user.createdAt}</p>
        </div>
      ))}
    </div>
  );
};

export default DmsUsersList;
