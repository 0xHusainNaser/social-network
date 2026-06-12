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
        <p className="text-body">
          {data.description
            ? LimitLength(data.description, 40)
            : LimitLength(data.desc, 40)}
        </p>
      </div>
      <button
        className="card-button"
        onClick={() => {
          data.groupId
            ? navigate(`/group/${data.groupId}`)
            : navigate(`/group/${data.id}`);
        }}
      >
        More info
      </button>
    </div>
  );
};

export default GroupCard;
