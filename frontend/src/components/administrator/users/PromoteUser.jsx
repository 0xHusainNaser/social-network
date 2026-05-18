import React, { useState } from "react";
import { EditRole } from "../../../utils/administrator/funcs";

const Promote = ({ userId, users, setter, currentUserRole }) => {
  const [role, setRole] = useState(
    users[users.findIndex((user) => user.ID === userId)].Role,
  );
  const allRoles = ["owner", "admin", "moderator", "user"];

  const roles =
    currentUserRole === "owner"
      ? allRoles
      : allRoles.slice(allRoles.indexOf(currentUserRole) + 1);

  const handlePromote = (role) => {
    const updatedUsers = users.map((user) =>
      user.ID === userId ? { ...user, Role: role } : user,
    );

    setter(updatedUsers);
  };

  return (
    <>
      {roles &&
        roles.map((item) => (
          <label key={item}>
            <input
              type="radio"
              value={item}
              name="role"
              checked={role === item}
              onChange={(e) => setRole(e.target.value)}
            />
            {item}
          </label>
        ))}
      <button
        onClick={() => {
          EditRole(userId, role);
          handlePromote(role);
        }}
      >
        Promote
      </button>
    </>
  );
};

export default Promote;
