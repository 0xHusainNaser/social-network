import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./css/GroupCard.css";
import { LimitLength } from "../utils/helpers";
import { API } from "../api/general";
import ConfirmModal from "./ConfirmModal";

const GroupCard = ({ data, mine = false, onClick = () => {} }) => {
  const navigate = useNavigate();
  const [deleteModal, setDeleteModal] = useState({ open: false });
  const [isRequested, setIsRequested] = useState(false);
  const [notificationId, setNotificationId] = useState("");
  const showDeleteModal = () => setDeleteModal({ open: true });
  const hideDeleteModal = () => setDeleteModal({ open: false });
  const groupId = data?.groupId ?? data?.id;

  const getGroupRequestNotification = async () => {
    const sentNotifications = (await API("/notifications")).Notifications.sent;
    return sentNotifications.find(
      (notification) =>
        notification.object === "group" &&
        Number(notification.objectId) === Number(groupId),
    );
  };

  useEffect(() => {
    if (mine || !groupId) return;
    const asyncEffect = async () => {
      const notification = await getGroupRequestNotification();
      setIsRequested(Boolean(notification));
      setNotificationId(notification?.notificationId ?? "");
    };
    asyncEffect();
  }, [groupId, mine]);

  const request = async (toJoin = true) => {
    if (toJoin) {
      await API("/members", "POST", { groupId, userId: 0 });
      const notification = await getGroupRequestNotification();
      setIsRequested(true);
      setNotificationId(notification?.notificationId ?? "");
      return;
    }

    const notification = notificationId
      ? { notificationId }
      : await getGroupRequestNotification();

    if (!notification) {
      setIsRequested(false);
      setNotificationId("");
      return;
    }

    await API("/notifications", "DELETE", {
      notificationId: notification.notificationId,
    });
    setIsRequested(false);
    setNotificationId("");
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
        {mine ? "More Info" : isRequested ? "Cancel Request" : "Join Request"}
      </button>
      {deleteModal.open && (
        <ConfirmModal
          open={deleteModal.open}
          title={isRequested ? "Cancel Join Request" : "Request Join Group"}
          message={
            isRequested
              ? "You already sent a request to join this group. Do you want to remove it?"
              : "Are you sure you want to request to join this group?"
          }
          onConfirm={() => {
            request(!isRequested);
            hideDeleteModal();
          }}
          onCancel={hideDeleteModal}
        />
      )}
    </div>
  );
};

export default GroupCard;
