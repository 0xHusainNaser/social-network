import React, { useEffect, useState } from "react";
import ProfilePosts from "../components/ProfilePosts";
import ProfileGroups from "../components/ProfileGroups";
import ProfileFollows from "../components/ProfileFollows";
import ProfileDetails from "../components/ProfileDetails";
import { useParams } from "react-router-dom";
import { API } from "../api/general";
import { GetUserPrivacy } from "../utils/helpers";
import ProfileAboutme from "../components/ProfileAboutme";
import "../components/css/profile.css";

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
      case "aboutMe":
        return (
          <div>
            <ProfileAboutme userId={id} />
          </div>
        );
      default:
        return <></>;
    }
  };

  return (
    <>
      <div className="profile-container">
        <div className="profile-shell">
          <ProfileDetails id={id} me={me} setUser={setUser} />
          {(userPr === 0 ||
            id === myId ||
            id === 0 ||
            followings.includes(id)) && (
            <div className="profile-content">
              <div className="profile-tabs" role="tablist" aria-label="Profile sections">
                {(!id || id === myId) && (
                  <button
                    className={tab === "activities" ? "active" : ""}
                    onClick={() => setTab("activities")}
                    type="button"
                  >
                    Activities
                  </button>
                )}
                <button
                  className={tab === "aboutMe" ? "active" : ""}
                  onClick={() => setTab("aboutMe")}
                  type="button"
                >
                  About me
                </button>
              </div>
              <div className="profile-tab-panel">{currentTab()}</div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Profile;
