import React, { useEffect, useState } from "react";
import { API } from "../api/general";
import { ImageFromBytes } from "./ImageFromBytes";

const ProfileFollows = () => {
  const [follows, setFollows] = useState({ followers: [], following: [] });
  useEffect(() => {
    const asyncEffect = async () => {
      const userId = (await API("/profile", "PUT")).Profile.ID;
      console.log("userId:",userId);
      const follows = await API("/follows", "PUT", { userId });
      console.log(follows);
    };
    asyncEffect();
  }, []);

  return (
    <>
      <div className="profile-follows">
        <div className="profile-head">Followers: || Following:</div>
        <div className="profile-follows-ribbon">
          {/* {groups.map((group) => (
            <div className="profile-follows" key={group.id}>
              <div className="profile-follows-title">{group.title}</div>
              <div className="profile--desc">{group.desc}</div>
              {post.image && <ImageFromBytes bytes={post.image} />}
            </div>
          ))} */}
        </div>
      </div>
    </>
  );
};

export default ProfileFollows;
