import React, { useEffect, useState } from "react";
import UserList from "./UserList";
import "../css/ControlUsers.css";
import { API } from "../../../api/general";

const ControlUsers = () => {
  const [users, setUsers] = useState([]);
  const [bannedUsers, setBannedUsers] = useState([]);

  useEffect(() => {
    const asyncEffect = async () => {
      const data = (await API("/admin/users"))["Admin-Users"];

      setUsers(data.users);
      setBannedUsers(data.bannedUsers);
    };
    asyncEffect();
  }, []);

  users?.forEach((user, index) => {
    bannedUsers?.forEach((banned) => {
      if (banned.Username === user.Username) {
        users.splice(index, 1);
      }
    });
  });

  return (
    <>
      <div>ControlUsers</div>
      <div className="control-user">
        {users && <UserList users={users} setter={setUsers} />}
        {bannedUsers && (
          <UserList
            users={bannedUsers}
            setter={setBannedUsers}
            isBanned={true}
          />
        )}
      </div>
    </>
  );
};

export default ControlUsers;
