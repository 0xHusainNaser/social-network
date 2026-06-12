import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./css/GroupCard.css";
import { LimitLength } from "../utils/helpers";
import { API } from "../api/general";
import ConfirmModal from "./ConfirmModal";

const GroupCard = ({ data, mine = false, onClick = () => {} }) => {
  const navigate = useNavigate();
  const [deleteModal, setDeleteModal] = useState({ open: false });
  const showDeleteModal = () => setDeleteModal({ open: true });
  const hideDeleteModal = () => setDeleteModal({ open: false });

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
            mine ? navigate(`/group/${data.id}`) : showDeleteModal();
          }
        }}
      >
        {mine ? "More info" : "Join Request"}
      </button>
      {deleteModal.open && (
        <ConfirmModal
          open={deleteModal.open}
          title="Request Join Group"
          message="Are you sure you want to request to join this group?"
          onConfirm={() => {
            joinRequest();
            hideDeleteModal();
          }}
          onCancel={hideDeleteModal}
        />
      )}
    </div>
  );
};

export default GroupCard;
