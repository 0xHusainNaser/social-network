import React, { useEffect, useState } from "react";
import { API } from "../api/general";
import { ImageFromBytes } from "./ImageFromBytes";
import "./css/profile.css";
import { Link } from "react-router-dom";

const ProfileFollows = ({ id }) => {
  const [follows, setFollows] = useState({ followers: [], following: [] });
  useEffect(() => {
    const asyncEffect = async () => {
      const userId = (await API("/profile", "PUT")).Profile.ID;
      const follows = (await API("/follows", "PUT", { userId })).Follows;
      setFollows({
        followers: follows.followers,
        following: follows.following,
      });
    };
    asyncEffect();
  }, []);
  const following = Object.entries(follows.following);
  const followers = Object.entries(follows.followers);

  return (
    <>
      <div className="profile-follows blue-box">
        <div className="profile-follow-box">
          <div className="profile-follow-head">
            Followers:{followers.length}
          </div>
          {followers.map(([key, value]) => (
            <Link key={key} to={`/profile/${key}`}>
              <div className="red-box">{value}</div>
            </Link>
          ))}
        </div>

        <div className="profile-follow-box">
          <div className="profile-follow-head">
            Following:{following.length}
          </div>
          {following.map(([key, value]) => (
            <Link key={key} to={`/profile/${key}`}>
              <div className="red-box">{value}</div>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
};

export default ProfileFollows;
