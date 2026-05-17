import React, { useEffect, useState } from "react";
import { API } from "../api/general";
import { Link } from "react-router-dom";
import crownIcon from "../assets/icons/crown.svg";
import medalIcon from "../assets/icons/medal.svg";
import "./css/members.css";
import InviteList from "./inviteList";

const GroupMembers = ({ groupId }) => {
  const [members, setMembers] = useState([]);
  const [showUsers, setShowUsers] = useState(false);
  useEffect(() => {
    const asyncEffect = async () => {
      const data = (await API("/members", "PUT", { groupId })).GroupMembers;
      setMembers(data);
    };
    asyncEffect();
  }, []);

  const Toggle = () => setShowUsers(!showUsers);
  const ToggleOn = () => setShowUsers(true);
  const ToggleOff = () => setShowUsers(false);

  return (
    <>
      <div>GroupMembers</div>
      <div className="group-members blue-box">
        <div className="group-members-header">
          <p>Total Members:{members.length}</p>
          <button onClick={ToggleOn}>+</button>
        </div>
        <div className="member">
          {members?.map((member) => (
            <Link key={member.userId} to={`/profile/${member.userId}`}>
              <p>
                {member.username}
                {member.role == "owner" && (
                  <img src={crownIcon} className="role-icon" />
                )}
                {member.role == "admin" && (
                  <img src={medalIcon} className="role-icon" />
                )}
              </p>
            </Link>
          ))}
        </div>
      </div>
      {showUsers && <InviteList groupId={groupId} offSwitch={ToggleOff} />}
    </>
  );
};

export default GroupMembers;
