import { API, ImageAPI } from "../api/general";
import defaultPfp from "../assets/images/default_pfp.jpg";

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

export const FetchMessage = async (message) => {
  const category = message.category;
  // [group | direct | notify-group | notify-follow | notify-event]
  switch (category) {
    case "group":
      break;
    case "direct":
      break;
    case "notify-group":
      break;
    case "notify-follow":
      const res = (
        await API("/notifications", "PUT", {
          notificationId: message.objectId,
        })
      ).Notifications;
      console.log("res:", res);
      break;
    case "notify-event":
      break;

    default:
      break;
  }
};
