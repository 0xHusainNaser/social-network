import React, { useEffect, useState } from "react";
import ProfilePosts from "../components/ProfilePosts";
import ProfileGroups from "../components/ProfileGroups";
import ProfileFollows from "../components/ProfileFollows";
import ProfileDetails from "../components/ProfileDetails";
import { Link, useNavigate, useParams } from "react-router-dom";
import { API } from "../api/general";
import { GetUserPrivacy } from "../utils/helpers";
import ProfileAboutme from "../components/ProfileAboutme";
import BlockedUsers from "../components/BlockedUsers";

const Profile = ({ me, setUser }) => {
  const [myId, setMyId] = useState();
  const id = Number(useParams().id) || 0;
  const [tab, setTab] = useState("");
  const [userPr, setUserPr] = useState(null);
  const [followings, setFollowings] = useState([]);

  useEffect(() => {
    const asyncEffect = async () => {
      const userId = (await API("/profile", "PUT")).Profile.ID;
      const userPrivacy = await GetUserPrivacy(id);
      setUserPr(userPrivacy);
      setMyId(userId);
      const follows = (await API("/follows", "PUT", { userId: 0 })).Follows
        .following;
      setFollowings(
        Object.keys(follows).map((key) => {
          return Number(key);
        }),
      );

      setTab(id === userId || id === 0 ? "activities" : "aboutMe");
    };
    asyncEffect();
  }, [id, myId]);

  const currentTab = () => {
    switch (tab) {
      case "activities":
        return (
          <div>
            <ProfilePosts />
            <ProfileGroups />
            <ProfileFollows />
          </div>
        );
        break;
      case "aboutMe":
        return (
          <div>
            <ProfileAboutme userId={id} me={me} />
          </div>
        );
        break;
      case "blocks":
        return (
          <div>
            <BlockedUsers />
          </div>
        );
      default:
        return <></>;
    }
  };

  return (
    <>
      <div className="profile-container">
        <div className="profile-left">
          <ProfileDetails id={id} me={me} setUser={setUser} />
        </div>
        {(userPr === 0 ||
          id === myId ||
          id === 0 ||
          followings.includes(id)) && (
          <div className="profile-right">
            {(!id || id === myId) && (
              <>
                <button onClick={() => setTab("activities")}>Activities</button>
                <button onClick={() => setTab("blocks")}>Blocks</button>
              </>
            )}
            <button onClick={() => setTab("aboutMe")}>About me</button>
            <div>{currentTab()}</div>
          </div>
        )}
      </div>
    </>
  );
};

export default Profile;
