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
const NotificationItem = ({ data, highlight, setter, tracker, hidden }) => {
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadData = async () => {
      setMessage(await MessageSelector(data));
      loadCompleted();
    };
    loadData();
  }, []);

  const loadCompleted = () => {
    tracker((prev) => {
      const newSet = prev.loaded;
      newSet.add(data.notificationId);
      return { ...prev, loaded: newSet };
    });
  };

  // const selfDelete = () => {
  //   setter((notifications) => notifications.filter(item => item.notificationId != data.notificationId))
  // }

  let classes = highlight ? "notify notify-highlight" : "notify";
  classes = hidden ? classes.concat(" hidden") : classes;
  if (message == "") return null;

  return (
    <>
      <div className={classes}>
        <img
          alt="notify-icon"
          src={NotificationIconSelector(data.object, data.action)}
          className="notify-item notify-icon"
        />
        <img
          src={data.isRead ? seen : unseen}
          alt="seen-icon"
          className="notify-seen"
        />
        <div className="notify-message">
          <p className="notify-item">{message}</p>
        </div>
        <div className="notify-actions">
          {!data.sent && (
            <IconButton
              id={`${data.notificationId}_accept`}
              icon={tick}
              classes="notify-item notify-action"
              hook={respond(data, true, setter)}
            />
          )}
          <IconButton
            id={`${data.notificationId}_reject`}
            icon={close}
            classes="notify-item notify-action"
            hook={respond(data, false, setter)}
          />
        </div>
      </div>
    </>
  );
};

export default NotificationItem;
