import React, { useEffect, useState } from "react";
import { API } from "../../../api/general";
import UserItem from "./UserItem";
import { useDroppable } from "@dnd-kit/core";

const UserList = ({ title, users, setter, isBanned = false, type, me}) => {
  const { setNodeRef, isOver } = useDroppable({
    id: type,
  });
  const [myProfile, setMyProfile] = useState(null);

  useEffect(() => {
    const asyncEffect = async () => {
      const data = (await API("/profile")).Profile;
      setMyProfile(data);
    };
    asyncEffect();
  }, []);

  return (
    <div className={`role-section ${isBanned ? "is-banned" : ""}`}>
      <div className="role-label">{title}</div>

      <div
        ref={setNodeRef}
        className={`users-container ${isOver ? "drop-active" : ""}`}
      >
        {users && users.length > 0 ? (
          users.map((user) => (
            <UserItem
              key={user.ID}
              user={user}
              from={type}
              myProfile={myProfile}
              isBanned={isBanned}
              users={users}
              setter={setter}
              me = {me}
            />
          ))
        ) : (
          <div className="empty-hint">No users</div>
        )}
      </div>
    </div>
  );
};

export default UserList;
