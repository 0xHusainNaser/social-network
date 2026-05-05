import { API } from "../api/general";
import followIcon from "../assets/icons/follow.svg";
import inviteIcon from "../assets/icons/invite.svg";
import requestIcon from "../assets/icons/request.svg";
import eventIcon from "../assets/icons/event.svg";

// expects data to contain at least this:
//  {
//      "sent": false or true,
//      "senderId": 1,
//      "receiverId": 2,
//      "objectId": 10,
//      "action": "follow" or "request" or "invite",
//  }
export const MessageSelector = async (data) => {
  console.log(data);
  if (data.sent === true) {
    const receiver = (await API("/profile", "PUT", { userId: data.receiverId }))
      .Profile;
    if (data.object === "follow") {
      return `You have sent a follow request to ${receiver.Username}`;
    }
    if (data.object === "event") {
      const event = (await API("/events", "PUT", { eventId: data.objectId }))
        .Events;
      const group = (await API("/groups", "PUT", { groupId: event.groupId }))
      .Groups;
      return `You have created an event in ${group.title} at ${event.time}`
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
    if (data.object === "event") {
      const event = (await API("/events", "PUT", { eventId: data.objectId }))
        .Events;
      const group = (await API("/groups", "PUT", { groupId: event.groupId }))
      .Groups;
      return `${sender.Username} have created an event in (${group.title}) at ${event.time}`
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
  } else if (object == "event") {
    return eventIcon;
  } else if (action == "invite") {
    return inviteIcon;
  } else {
    return requestIcon;
  }
};
