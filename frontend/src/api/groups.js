const API_URL = "/api";

export const GetGroupByIdAPI = async (id) => {
  const res = await fetch(`${API_URL}/groups`, {
    method: "PUT",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
        "groupId":id
    }),
  });

  return await res.json();
};

export const GroupsAPI = async (method='PUT', data) => {
  const res = await fetch(`${API_URL}/groups`, {
    method: method,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  return (await res.json()).Groups
}