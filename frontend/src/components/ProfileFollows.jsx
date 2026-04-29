import React, { useEffect, useState } from "react";
import { API } from "../api/general";
import { ImageFromBytes } from "./ImageFromBytes";

const ProfileFollows = () => {
  const [follows, setFollows] = useState({ followers: [], following: [] });
  useEffect(() => {
    const asyncEffect = async () => {
      const userId = (await API("/profile", "PUT")).Profile.ID;
      console.log(userId);
      const userId = await API("/follows", "PUT", { userId });
      const temp = await Promise.all(
        memberships.map(async (g) => {
          const data = (await API("/groups", "PUT", { groupId: g.groupId }))
            .Groups;
          return { id: g.groupId, title: data.title, desc: data.description };
        }),
      );

      setFollows(temp);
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
