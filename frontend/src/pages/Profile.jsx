import React, { useEffect, useState } from "react";
import ProfilePosts from "../components/ProfilePosts";
import ProfileGroups from "../components/ProfileGroups";
import ProfileFollows from "../components/ProfileFollows";
import ProfileDetails from "../components/ProfileDetails";
import { Link, useNavigate, useParams } from "react-router-dom";
import { API } from "../api/general";
import { GetUserPrivacy } from "../utils/helpers";

const Profile = ({me}) => {
  const [myId, setMyId] = useState();
  const [dmLink, setDmLink] = useState("");
  const id = Number(useParams().id) || 0;
  // console.log(id);
  

  // useEffect(() => {
  //   const asyncEffect = async () => {
  //     const temp = (await API("/profile")).Profile.ID;
  //     setMyId(temp);
  //   };
  //   asyncEffect();
  // }, [id, myId]);
  const [follows, setFollows] = useState({ followers: [], following: [] });
    useEffect(() => {
      const asyncEffect = async () => {
        const userId = (await API("/profile", "PUT")).Profile.ID;
        const userPrivacy = await GetUserPrivacy(id)        
        if (userPrivacy ==1) return
        const follows = (await API("/follows", "PUT", { userId:id })).Follows;
        setMyId(userId);
        setFollows({
          followers: follows.followers,
          following: follows.following,
        });
        
      };
      asyncEffect();
    }, [id, myId]);

  return (
    <>
      <div className="profile-container">
        <div className="profile-left">
          <ProfileDetails id={id} follows={follows} setFollows={setFollows} me={me} />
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
