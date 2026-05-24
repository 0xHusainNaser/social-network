import React from "react";
import { useNavigate } from "react-router-dom";
import "./css/GroupCard.css";
import { LimitLength } from "../utils/helpers";

const GroupCard = ({ data, onClick = () => {} }) => {
  const navigate = useNavigate();

  return (
    <div className="card">
      <div className="card-details">
        <p className="text-title">{LimitLength(data.title, 10)}</p>
        <p className="text-body">{LimitLength(data.description, 40)}</p>
      </div>
      <button className="card-button" onClick={()=>{navigate(`/group/${data.groupId}`)}}>
        More info
      </button>
    </div>
  );
};

export default GroupCard;
