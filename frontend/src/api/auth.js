import axios from "axios";

// const API_URL = import.meta.env.VITE_API_URL
const API_URL = "/api";

// ✅ LOGIN (form data)
export const loginAPI = (formData) =>
  axios.post(`${API_URL}/login`, formData, {
    withCredentials: true,
  });

// ✅ REGISTER (form data)
export const registerAPI = (formData) =>
  axios.post(`${API_URL}/register`, formData);

export const isTakenAPI = (data) =>
  axios.post(`${API_URL}/register/check`, data);

export const verifyOTP = (data) => axios.post(`${API_URL}/verify`, data);

export const resendEmailOTP = (data) => axios.post(`${API_URL}/resend`, data);

export const meAPI = async (userId = 0, avatar = false) => {
  const res = await fetch(`${API_URL}/profile`, {
    method: "PUT",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ userId, avatar }),
  });
  const data = await res.json();
  return data;
};

// INTRA LOGIN
export const loginIntraAPI = (formData) =>
  axios.post(`${API_URL}/login/intra`, formData, {
    withCredentials: true,
  });

export const registerIntraAPI = (body) =>
  axios.post(`${API_URL}/register/intra`, body, {
    withCredentials: true,
  });

export const logoutAPI = async () => {
  const res = await meAPI();
  const userId = res.Profile.ID;
  return axios.post(
    `${API_URL}/logout`,
    { userId },
    {
      withCredentials: true,
    },
  );
};

export const userAvatar = async (data) => {
  const res = await fetch(`${API_URL}/profile`, {
    method: "PUT",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  // console.log(await res.json());

  return await res.blob();
};
