import React, { useState } from "react";
import { BanUser } from "../../../utils/administrator/funcs";

const Ban = ({ userId }) => {
  const [expiry, setExpiry] = useState("");

  return (
    <>
      <div>
        <input
          type="datetime-local"
          onChange={(e) => {
            const toStr = new Date(e.target.value)
              .toISOString()
              .replace(".000", "");
            setExpiry(String(toStr));
          }}
        />
        <button onClick={() => BanUser(userId,expiry)}>Go to Hell</button>
      </div>
    </>
  );
};

export default Ban;
