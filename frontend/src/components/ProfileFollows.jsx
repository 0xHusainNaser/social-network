import React, { useEffect, useState } from "react";
import { API } from "../api/general";
import { ImageFromBytes } from "./ImageFromBytes";
import "./css/profile.css";
import { Link } from "react-router-dom";
import { Search, X } from "lucide-react";
import { createPortal } from "react-dom";

const ProfileFollows = ({ id, showfollowers, setShowFollowers }) => {
  const [follows, setFollows] = useState({ followers: [], following: [] });
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const asyncEffect = async () => {
      try {
        const userId = (await API("/profile", "PUT")).Profile.ID;
        const follows = (await API("/follows", "PUT", { userId })).Follows;
        setFollows({
          followers: follows.followers,
          following: follows.following,
        });
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };
    asyncEffect();
  }, []);
  const following = Object.entries(follows.following);
  const followers = Object.entries(follows.followers);
  // const users = Object.entries(allUsers);
  const handleChange = (event) => {
    setUsername(event.target.value);
  };
  const users = showfollowers ? followers : following;
  const filteredUsers = users.filter(([id, user]) =>
    user.toLowerCase().startsWith(username.toLowerCase()),
  );

  return createPortal(
    <div
      className="profile-follows-overlay modal-overlay"
      role="dialog"
      aria-modal="true"
    >
      <div className="profile-follows-popout">
        <div className="profile-follows-topbar">
          <div className="profile-follows-tabs">
            <button
              className={showfollowers ? "active" : ""}
              onClick={() => setShowFollowers(true)}
            >
              Followers
            </button>
            <button
              className={!showfollowers ? "active" : ""}
              onClick={() => setShowFollowers(false)}
            >
              Following
            </button>
          </div>
          <button
            className="profile-follows-close"
            onClick={() => setShowFollowers(null)}
            aria-label="Close"
            type="button"
          >
            <X />
          </button>
        </div>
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
          <div className="profile-follow-loading">Loading users...</div>
        ) : (
          <>
            {showfollowers && (
              <div className="profile-follow-box">
                <div className="profile-follow-head">
                  total: {followers.length}
                </div>
                {filteredUsers.length > 0 ? (
                  filteredUsers.map(([key, value]) => (
                    <Link
                      onClick={() => setShowFollowers(null)}
                      key={key}
                      to={`/profile/${key}`}
                    >
                      <div className="profile-follow-user">{value}</div>
                    </Link>
                  ))
                ) : (
                  <div className="profile-follow-empty">No users</div>
                )}
              </div>
            )}
            {!showfollowers && (
              <div className="profile-follow-box">
                <div className="profile-follow-head">
                  total: {following.length}
                </div>
                {filteredUsers.length > 0 ? (
                  filteredUsers.map(([key, value]) => (
                    <div
                      onClick={() => setShowFollowers(null)}
                      key={key}
                      to={`/profile/${key}`}
                    >
                      <div className="profile-follow-user">{value}</div>
                    </div>
                  ))
                ) : (
                  <div className="profile-follow-empty">No Users</div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>,
    document.getElementById("modal-root"),
  );
};

export default ProfileFollows;
