import React, { useEffect, useState } from "react";
import { API } from "../api/general";
import editIcon from "../assets/icons/edit.png";
import xIcon from "../assets/icons/x.png";

const ProfileAboutme = ({ userId, me }) => {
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
      <div>
        <p>First Name: {info.FirstName}</p>
        <p>Last Name: {info.LastName}</p>
        <p>Gender: {info.Gender}</p>
        <p>Role: {info.Role}</p>
        <p>Date Of Birth: {info.DateOfBirth}</p>
        <p>Email: {info.Email}</p>
        <p>Joined At: {info.CreatedAt}</p>
      </div>
    </>
  );
};

export default ProfileAboutme;
