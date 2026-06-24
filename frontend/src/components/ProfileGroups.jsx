import React, { useEffect, useState } from "react";
import { API } from "../api/general";
import { ImageFromBytes } from "./ImageFromBytes";
import { useNavigate } from "react-router-dom";

const ProfileGroups = () => {
  const [groups, setGroups] = useState([]);
  const navigate = useNavigate();
  useEffect(() => {
    const asyncEffect = async () => {
      const memberships = (await API("/members", "PUT")).GroupMembers;
      // console.log(memberships);
      const temp = await Promise.all(
        memberships.map(async (g) => {
          const data = (await API("/groups", "PUT", { groupId: g.groupId }))
            .Groups;
          return { id: g.groupId, title: data.title, desc: data.description };
        }),
      );

      setGroups(temp);
    };
    asyncEffect();
  }, []);
  // console.log("groups:", groups);

  return (
    <>
      <div className="profile-groups blue-box">
        <div className="profile-groups-head">
          groups:{groups.length}
        </div>
        <div className="profile-groups-ribbon red-box">
          {groups.map((group) => (
            <div className="profile-group" key={group.id} onClick={() => navigate(`/group/${group.id}`)}>
              <div className="profile-group-title">Title:{group.title}</div>
              {/* <div className="profile-group-desc">Description:{group.desc}</div> */}
              {/* {post.image && <ImageFromBytes bytes={post.image} />} */}
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default ProfileGroups;
