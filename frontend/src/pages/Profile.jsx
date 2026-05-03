import React from "react";
import ProfilePosts from "../components/ProfilePosts";
import ProfileGroups from "../components/ProfileGroups";
import ProfileFollows from "../components/ProfileFollows";
import ProfileDetails from "../components/ProfileDetails";

const Profile = () => {
  return (
    <>
      <div className="profile-container">
        <div className="profile-left">
          <ProfileDetails/>
        </div>
        <div className="profile-right">
          <ProfilePosts />
          <ProfileGroups />
          <ProfileFollows />
        </div>
      </div>
    </>
  );
};

export default Profile;
