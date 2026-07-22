import React, { useEffect, useState } from "react";
import ProfilePosts from "../components/ProfilePosts";
import ProfileGroups from "../components/ProfileGroups";
import ProfileFollows from "../components/ProfileFollows";
import ProfileDetails from "../components/ProfileDetails";
import { useLocation, useParams } from "react-router-dom";
import { API } from "../api/general";
import { GetUserPrivacy } from "../utils/helpers";
import ProfileAboutme from "../components/ProfileAboutme";
import BlockedUsers from "../components/BlockedUsers";
import "../components/css/profile.css";

const Profile = ({ me, setUser }) => {
  const [myId, setMyId] = useState();
  const id = Number(useParams().id) || 0;
  const [tab, setTab] = useState("");
  const [userPr, setUserPr] = useState(null);
  const [followings, setFollowings] = useState([]);
  const [details, setDetails] = useState({});
  const [error, setError] = useState(false);
  const location = useLocation();
  const admin = location.state?.admin;
  const reportId = location.state?.reportId;

  useEffect(() => {
    const asyncEffect = async () => {
      const data = (
        await API(admin ? "/admin/users" : "/profile", "PUT", {
          userId: id,
        })
      )[admin ? "Admin-Users" : "Profile"];

      setDetails(data);
      const userId = data.ID;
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

      setTab(me?.ID === userId || id === 0 ? "activities" : "aboutMe");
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
          </div>
        );
      case "aboutMe":
        return (
          <div>
            <ProfileAboutme details={details} />
          </div>
        );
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
        <div className="profile-shell">
          <ProfileDetails
            id={id}
            me={me}
            setUser={setUser}
            details={details}
            setDetails={setDetails}
            error={error}
            setError={setError}
            isAdmin = {admin}
          />
          {!error && (
            <>
              {(userPr === 0 ||
                id === me?.ID ||
                id === 0 ||
                followings.includes(id) ||
                admin) && (
                <div className="profile-content">
                  <div
                    className="profile-tabs"
                    role="tablist"
                    aria-label="Profile sections"
                  >
                    {(!id || id === me?.ID) && (
                      <>
                        <button
                          className={tab === "activities" ? "active" : ""}
                          onClick={() => setTab("activities")}
                          type="button"
                        >
                          Activities
                        </button>
                        <button
                          className={tab === "blocks" ? "active" : ""}
                          onClick={() => setTab("blocks")}
                        >
                          Blocks
                        </button>
                      </>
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
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default Profile;
