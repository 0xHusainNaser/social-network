import React, { useEffect, useState } from "react";
import { API } from "../api/general";
import { ImageFromBytes } from "./ImageFromBytes";

const ProfileFollows = () => {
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
  // console.log("following:", following);
  const followers = Object.entries(follows.followers);
  // console.log("following:", followers);

  return (
    <>
      <div className="profile-follows">
        <div className="profile-head">Followers: || Following:</div>
        <div className="profile-followers"></div>
        <div className="profile-following">
          {following.map(([key, value]) => {
            console.log("k:", key, ",v:", value);
          })}
        </div>
      </div>
    </>
  );
};

export default ProfileFollows;
