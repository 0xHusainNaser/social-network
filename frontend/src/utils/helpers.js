import { API, ImageAPI } from "../api/general";
import defaultPfp from "../assets/images/default_pfp.jpg";
import { MessageSelector } from "./notifications";

export function formatTimeAgo(dateString) {
  const inputDate = new Date(dateString);

  // add +3 hours
  inputDate.setHours(inputDate.getHours() + 3);

  const now = new Date();
  const diffMs = now - inputDate;

  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);
  const diffWeek = Math.floor(diffDay / 7);
  const diffYear = Math.floor(diffDay / 365);

  const plural = (value, unit) => `${value} ${unit}${value !== 1 ? "s" : ""}`;

  if (diffSec < 60) return plural(diffSec, "sec");
  if (diffMin < 60) return plural(diffMin, "min");
  if (diffHour < 24) return plural(diffHour, "hour");
  if (diffDay < 7) return plural(diffDay, "day");

  // 1–2 weeks shown as weeks
  if (diffWeek <= 2) return plural(diffWeek, "week");

  // after 2 weeks → full formatted date
  const pad = (n) => String(n).padStart(2, "0");

  const day = pad(inputDate.getDate());
  const month = pad(inputDate.getMonth() + 1);
  const year = inputDate.getFullYear();

  let hours = inputDate.getHours();
  const minutes = pad(inputDate.getMinutes());
  const ampm = hours >= 12 ? "pm" : "am";

  hours = hours % 12 || 12;

  const time = `${hours}:${minutes}${ampm}`;

  return `${day}/${month}/${year} • ${time}`;
}

export const enrichPosts = async (posts) => {
  return Promise.all(
    posts.map(async (post) => {
      const imagePromise = post.HasImage
        ? ImageAPI("/posts/images", { postId: post.ID })
        : Promise.resolve(null);

      const userPromise = post.UserID
        ? API("/profile", "PUT", { userId: post.UserID })
        : Promise.resolve(null);

      const [image, user] = await Promise.all([imagePromise, userPromise]);

      const userImage =
        user && user.Profile?.HasAvatar
          ? await ImageAPI("/profile", { userId: post.UserID, avatar: true })
          : null;

      return { ...post, image, user, userImage };
    }),
  );
};

export const enrichPost = async (post) => {
  return Promise.all(async () => {
    const imagePromise = post.HasImage
      ? ImageAPI("/posts/images", { postId: post.ID })
      : Promise.resolve(null);

    const userPromise = post.UserID
      ? API("/profile", "PUT", { userId: post.UserID })
      : Promise.resolve(null);

    const [image, user] = await Promise.all([imagePromise, userPromise]);

    const userImage =
      user && user.Profile?.HasAvatar
        ? await ImageAPI("/profile", { userId: post.UserID, avatar: true })
        : null;

    return { ...post, image, user, userImage };
  });
};

export const getUserAndAvatar = async (userId) => {
  const res = await API("/profile", "PUT", { userId });
  const user = res.Profile;

  const avatar = user.HasAvatar
    ? await ImageAPI("/profile", { userId, avatar: true })
    : defaultPfp;
  return { ...user, avatar };
};

export const ObjEqual = (obj1, obj2) => {
  const keys1 = Object.keys(obj1);
  const keys2 = Object.keys(obj2);

  if (keys1.length !== keys2.length) return false;

  return keys1.every((key) => obj1[key] === obj2[key]);
};

// we should return the message, and the username, and if url go to the thing.
// if it was a normal notification then move him to the notifications tab
// if a message, move to the chat.
// so it returns:
// {
//   username:'sender',
//   message:'has done something',
//   url:'see it here',
// }
// [group | direct | notify-group | notify-follow | notify-event]
const validCategories = [
  "group",
  "direct",
  "notify-group",
  "notify-follow",
  "notify-event",
];
export const FetchMessageData = async (data) => {
  const category = data.category;
  if (!validCategories.includes(category)) {
    console.log("invalid WS notification category!");
    return;
  }

  if (category == "direct") {
    const message = (
      await API("/dms", "PUT", { messageId: Number(data.objectId) })
    ).DirectMessages;

    return {
      username: message.sender.username,
      message: message.body,
      url: `/dms/${message.sender.userId}`,
    };
  }
  if (category == "group") {
    const message = (
      await API("/chats", "PUT", { messageId: Number(data.objectId) })
    ).GroupChats;
    console.log("test:", message.userId);

    const username = (await API("/profile", "PUT", { userId: message.userId }))
      .Profile.Username;
    return {
      username: username,
      message: message.body,
      url: `/group/${message.groupId}`,
    };
  }

  const notification = (
    await API("/notifications", "PUT", {
      notificationId: data.objectId,
    })
  ).Notifications;
  const url = `/notifications/${data.objectId}`;
  // const username = (
  //   await API("/profile", "PUT", {
  //     userId: notification.senderId,
  //   })
  // ).Profile.Username;
  const username = data.category;
  const message = await MessageSelector({ ...notification, sent: false });
  return { username, url, message };
};

export const GetUserPrivacy = async (userId) => {
  return (await API("/profile", "PUT", { userId })).Profile.Privacy;
};

export const GetFollowRequest = async (userId) => {
  const notifications = (await API("/notifications")).Notifications.sent;

  const notification = notifications.find(
    (notification) =>
      notification.object === "follow" && notification.receiverId === userId,
  );

  return notification
    ? { exists: true, notificationId: notification.notificationId }
    : { exists: false, notificationId: "" };
};

export const enrichDirectMessage = async (message) => {
  if (!message.hasImage || message.image) {
    return message;
  }
  message.image = await ImageAPI("/dms/images", {
    messageId: message.messageId || message.ID,
  });
  return message;
};

export const enrichGroupMessage = async (message) => {
  if (!message.hasImage || message.image) {
    return message;
  }
  message.image = await ImageAPI("/chats/images", {
    messageId: message.messageId || message.ID,
  });
  return message;
};

export const enrichGroupMessages = async (messages) => {
  if (!messages || messages.length === 0) return [];
  return Promise.all(
    messages.map(async (message) => {
      const userPromise = message.userId
        ? API("/profile", "PUT", { userId: message.userId })
        : Promise.resolve(null);

      const user = await userPromise;
      const profile = user.Profile;

      const avatar =
        message.userId && profile?.HasAvatar
          ? await ImageAPI("/profile", { userId: message.userId, avatar: true })
          : null;

      return {
        ...message,
        user: { username: profile.Username, avatar },
      };
    }),
  );
};

export const enrichComment = async (comment) => {
  if (!comment.HasImage || comment.image) {
    return comment;
  }
  comment.image = await ImageAPI("/comments/images", {
    commentId: comment.ID,
  });
  return comment;
};

export const LimitLength = (text, length) => {
  if (length < 4) return;
  return text.length > length ? text.slice(0, length - 3) + "..." : text;
};

export const CapitalizeFirstAlpha = (str) => {
  const index = str.search(/[a-z]/i);

  if (index === -1) return str; // no letters found

  return (
    str.slice(0, index) +
    str[index].toUpperCase() +
    str.slice(index + 1).toLowerCase()
  );
};
