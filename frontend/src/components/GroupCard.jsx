import React from "react";
import { useNavigate } from "react-router-dom";
import "./css/GroupCard.css";
import { LimitLength } from "../utils/helpers";
import { API } from "../api/general";

const GroupCard = ({ data, mine = false, onClick = () => {} }) => {
  const navigate = useNavigate();
  // if (mine)
  const joinRequest = async () => {
    await API("/members", "POST", { groupId: data?.groupId, userId: 0 });
  };
  return (
    <div className="card">
      <div className="card-details">
        <p className="text-title">{LimitLength(data.title, 10)}</p>
        <p className="text-body">
          {!mine
            ? LimitLength(data.description, 40)
            : LimitLength(data.desc, 40)}
        </p>
      </div>
      <button
        className="card-button"
        onClick={() => {
          {
            mine ? navigate(`/group/${data.id}`) : joinRequest();
          }
        }}
      >
        {mine ? "More info" : "Join Request"}
      </button>
    </div>
  );
};

export default GroupCard;
