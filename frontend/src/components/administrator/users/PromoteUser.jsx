import React, { useState } from "react";
import { EditRole } from "../../../utils/administrator/funcs";

const Promote = ({ userId }) => {
  const [role, setRole] = useState("");
  const roles = ["owner", "admin", "moderator", "user"];

  return (
    <>
      {roles &&
        roles.map((item) => (
          <label key={item}>
            <input
              type="radio"
              value={item}
              checked={role === item}
              onChange={(e) => setRole(e.target.value)}
            />
            {item}
          </label>
        ))}
      <button onClick={() => EditRole(userId, role)}>Promote</button>
    </>
  );
};

export default Promote;
