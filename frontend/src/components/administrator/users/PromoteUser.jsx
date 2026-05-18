import React, { useState } from "react";
import { EditRole } from "../../../utils/administrator/funcs";

const Promote = ({ userId, users, setter }) => {
  const [role, setRole] = useState(
    users[users.findIndex((user) => user.ID === userId)].Role,
  );
  const ROLES = ["owner", "admin", "moderator", "user"];

  const handlePromote = (role) => {
    const updatedUsers = users.map((user) =>
      user.ID === userId ? { ...user, Role: role } : user,
    );

    setter(updatedUsers);
  };

  return (
    <>
      {ROLES &&
        ROLES.map((item) => (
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
