import React, { useEffect, useState } from "react";
import { API } from "../api/general";
import "./css/profile.css";

const BlockedUsers = () => {
  const [blocks, setBlocks] = useState({});
  useEffect(() => {
    const asyncEffect = async () => {
      const data = (await API("/blocks")).Blocks.blocking;
      setBlocks(data);
    };
    asyncEffect();
  }, []);
  const unblockUsers = async (userId) => {
    try {
      await API("/blocks", "DELETE", { userId });
      setBlocks((prev) => {
        const updated = { ...prev };
        delete updated[userId];
        return updated;
      });
    } catch (error) {}
  };

  return (
    <div>
      {blocks &&
        Object.entries(blocks).map(([id, username]) => (
          <div key={id} className="block-users">
            <p>{username}</p>
            <button onClick={() => unblockUsers(Number(id))}>Unblock</button>
          </div>
        ))}
    </div>
  );
};

export default BlockedUsers;
