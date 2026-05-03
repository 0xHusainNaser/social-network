import React, { useEffect, useState } from "react";
import ProfilePosts from "../components/ProfilePosts";
import ProfileGroups from "../components/ProfileGroups";
import ProfileFollows from "../components/ProfileFollows";
import ProfileDetails from "../components/ProfileDetails";
import { Link, useParams } from "react-router-dom";
import { API } from "../api/general";

const Profile = () => {
  const [myId, setMyId] = useState();
  const id = Number(useParams().id) || 0;
  useEffect(() => {
    const asyncEffect = async () => {
      const temp = (await API("/profile")).Profile.ID;
      setMyId(temp);
    };
    asyncEffect();
  }, [id, myId]);

  return (
    <>
      <div className="profile-container">
        <div className="profile-left">
          <ProfileDetails id={id} />
        </div>
        <div className="profile-right">
          {(!id || id === myId) && (
            <>
              <ProfilePosts />
              <ProfileGroups />
              <ProfileFollows />
            </>
          )}
        </div>
        
      </div>
    </>
  );
};

export default Profile;
