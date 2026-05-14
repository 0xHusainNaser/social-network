import React, { useEffect, useState } from "react";
import { API } from "../../api/general";
import Promote from "./users/PromoteUser";
import Ban from "./users/BanUser";
import { DeleteUser } from "../../utils/administrator/funcs";

const ControlUsers = () => {
  const [users, setUsers] = useState([]);
  const [tab, setTab] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    const asyncEffect = async () => {
      const data = (await API("/admin/users"))["Admin-Users"];
      setUsers(data);
    };
    asyncEffect();
  }, []);

  const currentTab = () => {
    switch (tab) {
      case "promote":
        return <Promote userId={selectedUser} />;
        break;
      case "ban":
        return <Ban userId={selectedUser}/>;
        break;

      default:
        break;
    }
  };

  return (
    <>
      <div>ControlUsers</div>
      {users &&
        users.map((user) => (
          <div key={user.ID} className="red-box">
            <p>ID:{user.ID}</p>
            <p>Usernam:{user.Username}</p>
            <p>Role:{user.Role}</p>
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
              }}
            >
              Ban
            </button>
            <button onClick={() => DeleteUser(user.ID)}>Delete</button>
            {selectedUser === user.ID && <div>{currentTab()}</div>}
          </div>
        ))}
    </>
  );
};

export default ControlUsers;
