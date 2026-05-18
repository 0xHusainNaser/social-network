import React, { useEffect, useState } from "react";
import { API } from "../../api/general";
import Promote from "./users/PromoteUser";
import Ban from "./users/BanUser";
import { DeleteUser } from "../../utils/administrator/funcs";
import UserList from "./users/UserList";
import "./css/ControlUsers.css";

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
        {users && (
          <>
            <UserList users={users} setter={setUsers} />
            <UserList
              users={bannedUsers}
              setter={setBannedUsers}
              isBanned={true}
            />
          </>
        )}
      </div>
    </>
  );
};

export default ControlUsers;
