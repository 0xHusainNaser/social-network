import { API } from "./general";
import followIcon from "../assets/icons/follow.svg";
import inviteIcon from "../assets/icons/invite.svg";
import requestIcon from "../assets/icons/request.svg";
import { GetGroupByIdAPI } from "./groups";

const API_URL = "/api";

export const GetNotificationsAPI = async () => {
  const res = await fetch(`${API_URL}/notifications`, {
    method: "PUT",
    credentials: "include",
  });

  return await res.json();
};

// expects data to contain at least this:
//  {
//      "sent": false or true,
//      "senderId": 1,
//      "receiverId": 2,
//      "objectId": 10,
//      "action": "follow" or "request" or "invite",
//  }
export const MessageSelector = async (data) => {
  if (data.sent === true) {
    const receiver = (await API("/profile", "PUT", { userId: data.receiverId }))
      .Profile;
    if (data.object === "follow") {
      return `You have sent a follow request to ${receiver.Username}`;
    }

    const group = (await API("/groups", "PUT", { groupId: data.objectId }))
      .Groups;
    if (data.action === "invite") {
      return `You have Invited ${receiver.Username} to join your group (${group.title})`;
    } else {
      return `You have requested from ${receiver.Username} to join their group (${group.title})`;
    }
  } else {
    const sender = (await API("/profile", "PUT", { userId: data.senderId }))
      .Profile;
    if (data.object === "follow") {
      return `${sender.Username} has requested to follow you.`;
    }

    const group = (await API("/groups", "PUT", { groupId: data.objectId }))
      .Groups;
    if (data.action === "invite") {
      return `${sender.Username} has invited you to join their group (${group.title}).`;
    } else {
      return `${sender.Username} has requested to join your group (${group.title})`;
    }
  }
};

// expects:
//   action == "follow" or "request" or "invite"
export const NotificationIconSelector = (object, action) => {
  if (object == "follow") {
    return followIcon;
  } else if (action == "invite") {
    return inviteIcon;
  } else {
    return requestIcon;
  }
};
