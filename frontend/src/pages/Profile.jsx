import React from "react";
import ProfilePosts from "../components/ProfilePosts";
import ProfileGroups from "../components/ProfileGroups";
import ProfileFollows from "../components/ProfileFollows";

const Profile = () => {
  return (
    <>
      <div className="profile-container">
        <div className="profile-left">
          <div className="profile-avatar">daw</div>
          <div className="profile-details">fawd</div>
        </div>
        <div className="profile-right">
          <ProfilePosts />
          <div className="profile-groups">
            <ProfileGroups />
          </div>
          <div className="profile-follows">
            <ProfileFollows />
            <div className="profile-head"></div>
            <div className="profile-following"></div>
            <div className="profile-followers"></div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Profile;
