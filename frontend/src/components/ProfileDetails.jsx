import React, { useEffect, useRef, useState } from "react";
import { API, ImageAPI } from "../api/general";
import { ImageFromBytes } from "./ImageFromBytes";
import { getUserAndAvatar } from "../utils/helpers";

const ProfileDetails = () => {
  const [details, setDetails] = useState({});
  const info = useRef([]);
  useEffect(() => {
    const asyncEffect = async () => {
      const data = await getUserAndAvatar(0);
      info.current = Object.entries(data);
      setDetails(data);
        console.log(data);
    };
    asyncEffect();
  }, []);
  const unwanted = ['ID', 'HasAvatar', 'Privacy', 'avatar']
  return (
    <>
      <div className="profile-details">
        <div>ProfileDetails</div>

        {details.HasAvatar && (
          <ImageFromBytes bytes={details.avatar} className="profile-avatar" />
        )}
        <div className="profile-information">
          {info.current.map(([key, value]) => {
            if (!unwanted.includes(key) && value) {
              return (
                <div key={key}>
                  {key}:{value}
                </div>
              );
            }
          })}
        </div>
      </div>
    </>
  );
};

export default ProfileDetails;
