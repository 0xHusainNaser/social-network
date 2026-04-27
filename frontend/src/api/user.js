import { API } from "./general";

const API_URL = "/api";

export const GetUserProfileAPI = async (id) => {
  const res = await fetch(`${API_URL}/profile`, {
    method: "PUT",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
        "userId":id,
    }),
  });

  return await res.json();
};


export const ProfileAPI = async (method, data) => {
    const res = await fetch(`${API_URL}/profile`, {
    method: method,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  return (await res.json()).Profile
}
