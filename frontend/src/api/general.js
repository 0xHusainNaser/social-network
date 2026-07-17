import { showError } from "../utils/errors/errorService";
import { FormatError } from "../utils/errors/funcs";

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
    const errorMsg = await res.json();
    const readableError = FormatError(errorMsg);
    console.log("err: ", errorMsg);
    showError(readableError);
    throw new Error(readableError);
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
    showError("Failed to upload image");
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
    const errorMsg = await res.json();
    const readableError = FormatError(errorMsg);
    showError(readableError);
    throw new Error(readableError);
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
    console.log(
      `error{1158564}: [route: ${route}, method:${method}, data: ${data}], status: ${res.status}`,
    );
    return [res.status, null];
  }
};
