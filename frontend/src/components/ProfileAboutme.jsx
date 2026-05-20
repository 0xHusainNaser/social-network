import React, { useEffect, useState } from "react";
import { API } from "../api/general";
import editIcon from "../assets/icons/edit.png";
import xIcon from "../assets/icons/x.png"

const ProfileAboutme = ({ userId, me }) => {
  const [info, setInfo] = useState({});
  useEffect(() => {
    const asyncEffect = async () => {
      const data = (await API("/profile", "PUT", { userId })).Profile;
      setInfo(data);
    };
    asyncEffect();
  }, []);

  //   Email: "owner@gmail.com";
  //   HasAvatar: true;
  //   ID: 1;
  //   Privacy: 0;
  console.log(info);

  return (
    <>
      {userId === me.ID || userId === 0 ? (
        <MyProfile info={info} />
      ) : (
        <OthersProfile info={info} />
      )}
    </>
  );
};

const OthersProfile = ({ info }) => {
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

const MyProfile = ({ info }) => {
  const [isEditing, setIsEditing] = useState(false);
  return (
    <>
      <img src={isEditing ? xIcon:editIcon} alt="" onClick={() => setIsEditing(!isEditing)} />
      <div style={{ display: "flex", flexDirection: "column" }}>
        <label>
          First Name:
          <input
            type="text"
            placeholder={info.FirstName}
            disabled={!isEditing}
          />
        </label>
        <label>
          Last Name:
          <input
            type="text"
            placeholder={info.LastName}
            disabled={!isEditing}
          />
        </label>
        <label>
          Gender:
          {isEditing ? (
            <>
              <label>
                <input
                  type="radio"
                  name="gender"
                  value="male"
                  //   checked={info.Gender === "male"}
                />
                Male
              </label>
              <label>
                <input
                  type="radio"
                  name="gender"
                  value="female"
                  //   checked={info.Gender === "female"}
                />
                Female
              </label>
            </>
          ) : (
            <input
              type="text"
              placeholder={info.Gender}
              disabled={!isEditing}
            />
          )}
        </label>
        <label>
          Date Of Birth:
          {isEditing ? (
            <input type="date" placeholder={info.DateOfBirth} />
          ) : (
            <input type="text" placeholder={info.DateOfBirth} disabled />
          )}
        </label>
        <label>
          Role:
          <input type="text" placeholder={info.Role} disabled />
        </label>
        <label>
          Email:
          <input type="text" placeholder={info.Email} disabled />
        </label>
        <label>
          Joined At:
          <input type="text" placeholder={info.CreatedAt} disabled />
        </label>
      </div>
    </>
  );
};
export default ProfileAboutme;
