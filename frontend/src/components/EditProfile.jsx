import React, { useState } from "react";
import { ImageFromBytes } from "./ImageFromBytes";

const EditProfile = ({ info }) => {
  console.log(info);
  const [newData, setNewData] = useState(info);
  const handleInputsChange = (e) => {
    const name = e.target.name;
    const value = name === "avatar" ? e.target.files[0] : e.target.value;
    setNewData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };
  //   Username: "owner";
  //   FirstName: "anwar";
  //   LastName: "alghanem";
  //   Nickname: "";
  //   Bio: "";
  //   Gender: "male";
  //   DateOfBirth: "2004-01-10";
  //   Privacy: 0;
  //   Role: "owner";
  //   Email: "owner@gmail.com";
  //   CreatedAt: "2026-05-24";
  return (
    <>
      <div className="edit-profile">
        {info.HasAvatar ? (
          <ImageFromBytes bytes={info.avatar} cName="profile-avatar" />
        ) : (
          <img
            loading="lazy"
            className="profile-avatar"
            src={info.avatar}
            alt="profile"
          />
        )}
        <label>
          Username:{" "}
          <input
            name="Username"
            type="text"
            value={newData.Username}
            onChange={handleInputsChange}
          />
        </label>
        <label>
          Nickname:{" "}
          <input
            name="Nickname"
            type="text"
            value={newData.Nickname}
            onChange={handleInputsChange}
          />
        </label>
        <label>
          Bio:{" "}
          <textarea
            name="Bio"
            value={newData.Bio}
            onChange={handleInputsChange}
          ></textarea>
        </label>
        <label>
          First Name:{" "}
          <input
            name="FirstName"
            type="text"
            value={newData.FirstName}
            onChange={handleInputsChange}
          />
        </label>
        <label>
          Last Name:{" "}
          <input
            name="LastName"
            type="text"
            value={newData.LastName}
            onChange={handleInputsChange}
          />
        </label>
        <span>Gender</span>
        <label>
          Male
          <input
            type="radio"
            name="Gender"
            value="male"
            checked={newData.Gender === "male"}
            onChange={handleInputsChange}
          />
        </label>
        <label>
          Female
          <input
            type="radio"
            name="Gender"
            value="female"
            checked={newData.Gender === "female"}
            onChange={handleInputsChange}
          />
        </label>
        <label>
          Date Of Birth:{" "}
          <input
            type="date"
            name="DateOfBirth"
            value={newData.DateOfBirth}
            onChange={handleInputsChange}
          />
        </label>
        <label>
          Role: <input type="text" placeholder={newData.Role} disabled />
        </label>
        <label>
          Email: <input type="email" placeholder={newData.Email} disabled />
        </label>
        <label>
          Joined At:{" "}
          <input type="text" placeholder={newData.CreatedAt} disabled />
        </label>
      </div>
    </>
  );
};

export default EditProfile;
