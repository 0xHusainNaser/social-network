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
    console.log("re:", await res.json());

    throw new Error("somthing bad");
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
    throw new Error("somthing bad");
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
    throw new Error("somthing bad");
  }
};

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
    console.log(`error{1158564}: [route: ${route}, method:${method}, data: ${data}], status: ${res.status}`)
    return [res.status, null];
  }
};
