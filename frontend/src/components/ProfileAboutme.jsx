import React, { useEffect, useState } from "react";
import { API } from "../api/general";

const ProfileAboutme = ({ userId }) => {
  const [info, setInfo] = useState({});
  useEffect(() => {
    const asyncEffect = async () => {
      const data = (await API("/profile", "PUT", { userId })).Profile;
      setInfo(data);
    };
    asyncEffect();
  }, []);

  return (
    <>
      <div className="profile-about-grid">
        <p>
          <span>First Name</span>
          {info.FirstName || "-"}
        </p>
        <p>
          <span>Last Name</span>
          {info.LastName || "-"}
        </p>
        <p>
          <span>Gender</span>
          {info.Gender || "-"}
        </p>
        <p>
          <span>Date Of Birth</span>
          {info.DateOfBirth || "-"}
        </p>
        <p>
          <span>Email</span>
          {info.Email || "-"}
        </p>
      </div>
    </>
  );
};

export default ProfileAboutme;
