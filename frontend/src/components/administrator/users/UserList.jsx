import React, { useEffect, useState } from "react";
import Promote from "./PromoteUser";
import Ban from "./BanUser";
import { DeleteUser } from "../../../utils/administrator/funcs";
import { API } from "../../../api/general";

const UserList = ({ users, setter, isBanned = false }) => {
  const [tab, setTab] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [toBan, setToBan] = useState(false);
  const [myId, setMyId] = useState(null);

  useEffect(() => {
    const asyncEffect = async () => {
      const data = (await API("/profile")).Profile.ID;
      setMyId(data);
    };
    asyncEffect();
  }, []);

  const currentTab = () => {
    switch (tab) {
      case "promote":
        return <Promote userId={selectedUser} users={users} setter={setter} />;
        break;
      case "ban":
        return <Ban userId={selectedUser} toBan={toBan} />;
        break;

      default:
        break;
    }
  };
  return (
    <div className="user-list-container">
      {users && (
        <>
          {isBanned ? <p>Banned</p> : <p>Users</p>}
          {users.map((user) => (
            <div key={user.ID} className="red-box">
              <p>ID:{user.ID}</p>
              <p>Usernam:{user.Username}</p>
              <p>Role:{user.Role}</p>
              {isBanned && <p>Expiry:{user.Expiry}</p>}
              {myId !== user.ID && (
                <>
                  <button
                    onClick={() => {
                      setTab("promote");
                      setSelectedUser(user.ID);
                    }}
                  >
                    Edit Role
                  </button>
                  <button
                    onClick={() => {
                      setTab("ban");
                      setSelectedUser(user.ID);
                      setToBan(!isBanned);
                    }}
                  >
                    {isBanned ? "Unban" : "Ban"}
                  </button>
                  <button onClick={() => DeleteUser(user.ID)}>Delete</button>
                </>
              )}
              {selectedUser === user.ID && <div>{currentTab()}</div>}
            </div>
          ))}
        </>
      )}
    </div>
  );
};

export default UserList;
