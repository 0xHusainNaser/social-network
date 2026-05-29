import React, { useState } from "react";
import { FormAPI } from "../api/general";
import { ImageFromBytes } from "./ImageFromBytes";

const EditProfile = ({ info, onClose, onProfileUpdated }) => {
  const [newData, setNewData] = useState(info);
  const profileFormFields = {
    Username: "username",
    FirstName: "firstName",
    LastName: "lastName",
    DateOfBirth: "dateOfBirth",
    Gender: "gender",
    Nickname: "nickName",
    Bio: "bio",
    Privacy: "privacy",
    avatar: "avatar",
  };

  const handleInputsChange = (e) => {
    const name = e.target.name;
    const value = name === "avatar" ? e.target.files[0] : e.target.value;
    setNewData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };
  const onSave = async () => {
    const formData = new FormData();

    Object.entries(profileFormFields).forEach(([key, formKey]) => {
      if (newData[key] !== info[key]) {
        formData.append(formKey, newData[key]);
      }
    });

    await FormAPI("/profile", formData, "PATCH");
    await onProfileUpdated();
  };

  return (
    <>
      <div className="edit-profile">
        <button onClick={onClose}>X</button>
        <label className="edit-profile-avatar">
          {info.HasAvatar ? (
            <ImageFromBytes bytes={info.avatar} cName="profile-avatar" />
          ) : (
            <img
              loading="lazy"
              className="profile-avatar"
              src={info.avatar}
              alt="profile"
            ></img>
          )}
          <span className="edit-profile-avatar-change">Change</span>
          <input
            className="edit-profile-avatar-input"
            name="avatar"
            type="file"
            accept="image/*"
            onChange={handleInputsChange}
          />
        </label>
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
        {/* <label>
          Role: <input type="text" placeholder={newData.Role} disabled />
        </label>
        <label>
          Email: <input type="email" placeholder={newData.Email} disabled />
        </label>
        <label>
          Joined At:{" "}
          <input type="text" placeholder={newData.CreatedAt} disabled />
        </label> */}
        <button onClick={onSave}>Save</button>
      </div>
    </>
  );
};

export default EditProfile;
