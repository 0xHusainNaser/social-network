import React, { useEffect, useState } from "react";
import { API } from "../api/general";
import "./css/BlockedUsers.css";
import { Search, X } from "lucide-react";
import ConfirmModal from "./ConfirmModal";

const BlockedUsers = () => {
  const [blocks, setBlocks] = useState({});
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState("");
  const [showModal, setShowModal] = useState({
    open: false,
    user: { id: null, username: null },
  });

  useEffect(() => {
    const asyncEffect = async () => {
      try {
        const data = (await API("/blocks")).Blocks.blocking;
        setBlocks(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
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
      setShowModal({ open: false, user: { id: null, username: null } });
    } catch (error) {
      console.error(error);
    }
  };

  const blockEntries = Object.entries(blocks);
  const handleChange = (event) => {
    setUsername(event.target.value);
  };

  const filteredUsers = blockEntries.filter(([id, user]) =>
    user.toLowerCase().startsWith(username.toLowerCase()),
  );

  return (
    <>
      <div className="blocked-users-section">
        <div className="search-box">
          <Search className="search-icon" />

          <input
            type="text"
            placeholder="Search users..."
            value={username}
            onChange={handleChange}
          />
        </div>
        {loading ? (
          <div className="blocked-users-loading">Loading blocked users...</div>
        ) : filteredUsers.length > 0 ? (
          filteredUsers.map(([id, username]) => {
            return (
              <div key={id} className="blocked-user-row">
                <span className="blocked-user-name">{username}</span>
                <button
                  className="unblock-btn"
                  onClick={() => {
                    setShowModal({ open: true, user: { id, username } });
                  }}
                  title="Unblock user"
                >
                  <X size={16} />
                </button>
              </div>
            );
          })
        ) : (
          <div className="blocked-users-empty">No blocked users</div>
        )}
      </div>
      {showModal.open && (
        <ConfirmModal
          open={showModal.open}
          title={`Unblock ${showModal.user.username}`}
          message={`Are you sure want to unblock ${showModal.user.username}?`}
          loading={loading}
          onConfirm={() => unblockUsers(Number(showModal.user.id))}
          onCancel={() =>
            setShowModal({ open: false, user: { id: null, username: null } })
          }
        />
      )}
    </>
  );
};

export default BlockedUsers;
