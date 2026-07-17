import { GlobalNavigation } from "../components/GlobalContext";

const API_URL = "/api";

export const API = async (route, method = "PUT", data = {}) => {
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
    if (res.status == 503) {
      GlobalNavigation("/error/maintenance")
    }
    const errorMsg = await res.json();
    const path = Object.keys(errorMsg);
    const err = Object.values(errorMsg);
    console.log("err: ", errorMsg);
    throw new Error(`${path}: ${err}`);
  }
};

export const ImageAPI = async (route, data) => {
  const res = await fetch(`${API_URL}${route}`, {
    method: "PUT",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  if (res.ok) {
    return await res.blob();
  } else {
    throw new Error("something bad");
  }
};

export const FormAPI = async (route, formData, method = "POST") => {
  const res = await fetch(`${API_URL}${route}`, {
    method: method,
    credentials: "include",
    body: formData,
  });
  if (res.ok) {
    return await res.json();
  } else {
    const errorMsg = await res.json();
    const path = Object.keys(errorMsg);
    const err = Object.values(errorMsg);
    console.log("err: ", errorMsg);
    throw new Error(`${path}: ${err}`);
  }
};

// returns [status , json data]
export const SafeAPI = async (route, method = "PUT", data = {}) => {
  const res = await fetch(`${API_URL}${route}`, {
    method: method,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  try {
    return [res.status, await res.json()];
  } catch {
    console.log(`error{1158564}: [route: ${route}, method:${method}], status: ${res.status},`, "data:", data)
    if (res.status == 503) {
      GlobalNavigation("/error/maintenance")
    }
    return [res.status, null];
  }
};
