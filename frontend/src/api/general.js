// export const API = async ({route, method='PUT', data}) => {
const API_URL = "/api";

export const API = async (route, method = "PUT", data={}) => {
  const res = await fetch(`${API_URL}${route}`, {
    method: method,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  if (res.ok) {
    return await res.json();
  } else {
    return null;
  }
};

export const ImageAPI = async (route, data, method='PUT') => {
  const res = await fetch(`${API_URL}${route}`, {
    method: method,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  if (res.ok) {
    return await res.blob();
  } else {
    return null
  }
};