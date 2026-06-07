import React, { useEffect, useState } from "react";
import { API } from "../api/general";
import { useNavigate } from "react-router-dom";
import { ImageFromBytes } from "./ImageFromBytes";

const DmsUsersList = () => {
  const [username, setUsername] = useState("");
  const [users, setUsers] = useState(null);
  const navigate = useNavigate();
  const [msg, setMsg] = useState(null);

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
    const asyncEffect = async () => {
      const data = await Promise.all(
        usersList.map(async ([id, username], i) => {
          const data = (
            await API("/dms", "PUT", {
              userId: Number(id),
            })
          ).DirectMessages[0];
          return [id, username, data.body, data.createdAt];
        }),
      );
      setMsg(data);

      //   setMsg(data);
    };

    asyncEffect();
    console.log(usersList);
  }, [users]);

  const filteredUsers = msg
    ? msg
        .filter(([id, user]) =>
          user.toLowerCase().startsWith(username.toLowerCase()),
        )
        .sort((a, b) => new Date(b[3]).getTime() - new Date(a[3]).getTime())
    : [];
  const handleChange = (event) => {
    setUsername(event.target.value);
  };

  return (
    <div className="dm-UsersList">
      <input type="text" value={username} onChange={handleChange} />
      {filteredUsers.map(([id, user, body, date]) => (
        <div
          onClick={() => navigate(`/dms/${id}`)}
          key={id}
          id={location.pathname === `/dms/${id}` ? "active-dm-user" : ""}
        >
          <p>@{user}</p>
          <p>{body}</p>
          <p>{date}</p>
        </div>
      ))}
    </div>
  );
};

export default DmsUsersList;
