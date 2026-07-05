import React, { useEffect, useState } from "react";
import { API } from "../api/general";

const ProfileAboutme = ({ details }) => {

  return (
    <>
      <div className="profile-about-grid">
        <p>
          <span>First Name</span>
          {details.FirstName || "-"}
        </p>
        <p>
          <span>Last Name</span>
          {details.LastName || "-"}
        </p>
        <p>
          <span>Gender</span>
          {details.Gender || "-"}
        </p>
        <p>
          <span>Date Of Birth</span>
          {details.DateOfBirth || "-"}
        </p>
        <p>
          <span>Email</span>
          {details.Email || "-"}
        </p>
      </div>
    </>
  );
};

export default ProfileAboutme;
