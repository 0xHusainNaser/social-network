import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./css/GroupCard.css";
import { LimitLength } from "../utils/helpers";
import { API } from "../api/general";
import ConfirmModal from "./ConfirmModal";

const backgrounds = [
  "linear-gradient(135deg, #2b225f, #7c5cff)",
  "linear-gradient(135deg, #1f2937, #3b82f6)",
  "linear-gradient(135deg, #312e81, #9333ea)",
  "linear-gradient(135deg, #0f172a, #2563eb)",
  "linear-gradient(135deg, #3b0764, #a855f7)",
  "linear-gradient(135deg, #1e1b4b, #6366f1)",
  "linear-gradient(135deg, #111827, #4f46e5)",
  "linear-gradient(135deg, #18181b, #7c3aed)",
];
const GroupCard = ({ data, mine = false, onClick = () => {} }) => {
  const navigate = useNavigate();
  const [deleteModal, setDeleteModal] = useState({ open: false });
  const [isRequested, setIsRequested] = useState(false);
  const [isInvited, setIsInvited] = useState(false);
  const [notificationId, setNotificationId] = useState("");
  const [inviteNotificationId, setInviteNotificationId] = useState("");
  const showDeleteModal = () => setDeleteModal({ open: true });
  const hideDeleteModal = () => setDeleteModal({ open: false });
  const groupId = data?.groupId ?? data?.id;

  const bgIndex = groupId
    ? Number(groupId) % backgrounds.length
    : Math.floor(Math.random() * backgrounds.length);

  const getGroupNotifications = async () => {
    const notifications = (await API("/notifications", "PUT", { groupId }))
      .Notifications;
    const requestNotification = notifications.sent.find(
      (notification) => notification.action == "request",
    );
    const inviteNotification = notifications.received.find(
      (notification) => notification.action == "invite",
    );
    return { requestNotification, inviteNotification };
  };

  useEffect(() => {
    if (mine || !groupId) return;
    const asyncEffect = async () => {
      const { requestNotification, inviteNotification } =
        await getGroupNotifications();
      setIsRequested(Boolean(requestNotification));
      setNotificationId(requestNotification?.notificationId ?? "");
      setIsInvited(Boolean(inviteNotification));
      setInviteNotificationId(inviteNotification?.notificationId ?? "");
    };
    asyncEffect();
  }, [groupId, mine]);

  const request = async (toJoin = true) => {
    if (isInvited) {
      await API("/notifications", "POST", {
        notificationId: inviteNotificationId,
        action: "accept_invite",
      });
      setIsInvited(false);
      setInviteNotificationId("");
      navigate(`/group/${groupId}`);
      return;
    }

    if (toJoin) {
      await API("/members", "POST", { groupId, userId: 0 });
      const { requestNotification } = await getGroupNotifications();
      setIsRequested(true);
      setNotificationId(requestNotification?.notificationId ?? "");
      return;
    }

    const { requestNotification } = notificationId
      ? { requestNotification: { notificationId } }
      : await getGroupNotifications();

    if (!requestNotification) {
      setIsRequested(false);
      setNotificationId("");
      return;
    }

    await API("/notifications", "DELETE", {
      notificationId: requestNotification.notificationId,
    });
    setIsRequested(false);
    setNotificationId("");
  };
  return (
    <div
      className="card"
      style={{
        background: backgrounds[bgIndex],
      }}
      onClick={() => {
        if (mine) {
          navigate(`/group/${data.id}`);
        } else {
          onClick();
        }}}
    >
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
        {mine
          ? "View Group"
          : isInvited
            ? "Accept Invite"
            : isRequested
              ? "Cancel Request"
              : "Join Request"}
      </button>
      {deleteModal.open && (
        <ConfirmModal
          open={deleteModal.open}
          title={
            isInvited
              ? "Accept Invite"
              : isRequested
                ? "Cancel Join Request"
                : "Request Join Group"
          }
          message={
            isInvited
              ? "You have been invited to join this group. Do you want to accept?"
              : isRequested
                ? "You already sent a request to join this group. Do you want to remove it?"
                : "Are you sure you want to request to join this group?"
          }
          onConfirm={() => {
            if (isInvited) request();
            else request(!isRequested);
            hideDeleteModal();
          }}
          onCancel={hideDeleteModal}
        />
      )}
    </div>
  );
};

export default GroupCard;
