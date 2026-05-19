import React, { use, useEffect, useState } from "react";
import Promote from "./PromoteUser";
import Ban from "./BanUser";
import { DeleteUser } from "../../../utils/administrator/funcs";
import { API } from "../../../api/general";
import meIcon from "../../../assets/icons/me.svg";

const UserList = ({ users  , setter, isBanned = false }) => {
  const [tab, setTab] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [toBan, setToBan] = useState(false);
  const [myProfile, setMyProfile] = useState(null);
  const allRoles = ["owner", "admin", "moderator", "user"];

  useEffect(() => {
    const asyncEffect = async () => {
      const data = (await API("/profile")).Profile;
      setMyProfile(data);
    };
    if (users.length) {
      const userIndex = users?.findIndex((user) => user.ID === myProfile?.ID);
      console.log(userIndex);

      if (userIndex > -1) {
        users?.unshift(users.splice(userIndex, 1)[0]);
      }
    }
    asyncEffect();
  }, [users]);

  const roles =
    myProfile?.Role === "owner"
      ? allRoles
      : allRoles.slice(allRoles.indexOf(myProfile?.Role) + 1);

  const currentTab = () => {
    switch (tab) {
      case "promote":
        return (
          <Promote
            userId={selectedUser}
            users={users}
            setter={setter}
            currentUserRole={myProfile.Role}
          />
        );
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
              {myProfile?.ID === user.ID && <img src={meIcon} alt="" />}
              <p>ID:{user.ID}</p>
              <p>Usernam:{user.Username}</p>
              <p>Role:{user.Role}</p>
              {isBanned && <p>Expiry:{user.Expiry}</p>}
              {myProfile?.ID !== user.ID && (
                <>
                  {myProfile?.Role !== user.Role &&
                    roles.includes(user.Role) && (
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
                        <button onClick={() => DeleteUser(user.ID)}>
                          Delete
                        </button>
                      </>
                    )}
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
