import React, { useRef, useState } from "react";
import { BanUser } from "../../../utils/administrator/funcs";

const Ban = ({ userId, toBan }) => {
  const [expiry, setExpiry] = useState(null);
  const isRunned = useRef(false);
  const [banType, setBanType] = useState(true);

  if (!toBan) {
    if (isRunned.current) return;
    isRunned.current = true;
    BanUser(userId);
    return;
  }

  return (
    <>
      <div>
        <select
          name=""
          id=""
          onChange={(e) => {
            setBanType(e.target.value === "false");
            e.target.value === "false" && setExpiry(null);
          }}
        >
          <option value={false}>Forever</option>
          <option value={true}>Choose Time</option>
        </select>
        {!banType && (
          <input
            type="datetime-local"
            onChange={(e) => {
              const toStr = new Date(e.target.value)
                .toISOString()
                .replace(".000", "");
              setExpiry(String(toStr));
            }}
          />
        )}

        <button onClick={() => BanUser(userId, expiry || null)}>
          Go to Hell
        </button>
      </div>
    </>
  );
};

export default Ban;
