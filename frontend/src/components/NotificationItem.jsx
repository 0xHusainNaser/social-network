import React, { useContext, useEffect, useState } from "react";
import IconButton from "./IconButton";
import tick from "../assets/icons/tick.svg";
import close from "../assets/icons/close.svg";
import inspect from "../assets/icons/inspect.svg";
import seen from "../assets/icons/seen.svg";
import unseen from "../assets/icons/unseen.svg";
import {
  MessageSelector,
  NotificationIconSelector,
} from "../utils/notifications";
import { API } from "../api/general";
import { PopupContext } from "../pages/Notifications";

// accept can be true on acceptance, and false on rejection.
const respond = (data, accept, killSwitch = (id) => {}) => {
  return () => {
    const type =
      data.object == "follow"
        ? "follow"
        : data.object == "event"
          ? "event"
          : data.action == "invite"
            ? "invite"
            : "request";
    const action = accept ? "accept" : "reject";
    try {
      const res = API("/notifications", "POST", {
        notificationId: data.notificationId,
        action: `${action}_${type}`,
      });
      killSwitch(data.notificationId);
    } catch (err) {
      console.error(err);
    }
  };
};

// data must be a notification item like this
//  {
//      "sent": false or true,
//      "notificationId": "uuid",
//      "senderId": 1,
//      "receiverId": 2,
//      "objectId": 10,
//      "object": "follow" or "request" or "invite",
//      "createdAt": "2026-03-24 10:00:00"
//  }
const NotificationItem = ({ data, highlight, setter }) => {
  const [message, setMessage] = useState("loading...");

  useEffect(() => {
    const loadData = async () => {
      setMessage(await MessageSelector(data));
      // setMessage("This is a Notification test")
    };
    loadData();
  }, []);

  // const selfDelete = () => {
  //   setter((notifications) => notifications.filter(item => item.notificationId != data.notificationId))
  // }

  const classes = [
    "notification-card",
    "notify",
    data.isRead ? "read" : "unread",
    highlight ? "highlight notify-highlight" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <article className={classes}>
      <div className="notify-icon-wrap">
        <img
          alt="notify-icon"
          src={NotificationIconSelector(data.object, data.action)}
          className="notify-item notify-icon"
        />
      </div>

      <div className="notify-message">
        <p className="notify-item">{message}</p>
      </div>

      <img
        src={data.isRead ? seen : unseen}
        alt={data.isRead ? "read notification" : "unread notification"}
        className="notify-seen"
      />

      <div className="notify-actions">
        {!data.sent && (
          <IconButton
            id={`${data.notificationId}_accept`}
            alt="accept notification"
            icon={tick}
            classes="notify-item notify-action accept"
            hook={respond(data, true, setter)}
          />
        )}
        <IconButton
          id={`${data.notificationId}_reject`}
          alt={data.sent ? "cancel notification" : "reject notification"}
          icon={close}
          classes="notify-item notify-action reject"
          hook={respond(data, false, setter)}
        />
      </div>
    </article>
  );
};

export default NotificationItem;
