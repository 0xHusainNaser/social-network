import React, { useEffect, useRef, useState } from "react";
import { API, ImageAPI } from "../api/general";
import { ImageFromBytes } from "./ImageFromBytes";
import { getUserAndAvatar, ObjEqual } from "../utils/helpers";
import { useParams } from "react-router-dom";

const ProfileDetails = ({ id }) => {
  const [details, setDetails] = useState({});
  const info = useRef([]);
  useEffect(() => {
    const asyncEffect = async () => {
      const data = await getUserAndAvatar(id);

      if (ObjEqual({ ...data, avatar: null }, { ...details, avatar: null }))
        return;
      info.current = Object.entries(data);
      setDetails(data);
      console.log(data);
    };
    asyncEffect();
  }, [details, id]);
  const unwanted = ["ID", "HasAvatar", "Privacy", "avatar"];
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
