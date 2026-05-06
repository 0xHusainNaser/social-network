import React, { useEffect, useState } from "react";
import ProfilePosts from "../components/ProfilePosts";
import ProfileGroups from "../components/ProfileGroups";
import ProfileFollows from "../components/ProfileFollows";
import ProfileDetails from "../components/ProfileDetails";
import { Link, useNavigate, useParams } from "react-router-dom";
import { API } from "../api/general";

const Profile = () => {
  const [myId, setMyId] = useState();
  const [dmLink, setDmLink] = useState("");
  const id = Number(useParams().id) || 0;
  const navigate = useNavigate();
  useEffect(() => {
    const asyncEffect = async () => {
      const myid = (await API("/profile")).Profile.ID;
      setMyId(myid);

      if (id != 0 && id != myid) {
        const follows = (await API("/follows", "PUT", {})).Follows;
        const followsIds = [
          ...Object.keys(follows.followers),
          ...Object.keys(follows.following),
        ];

        if (followsIds.includes(id.toString())) setDmLink(`/dms/${id}`);
      }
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
          {dmLink != "" && (
            <>
              <Link to={dmLink}>DM</Link>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default Profile;
