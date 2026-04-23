import axios from 'axios'

// const API_URL = import.meta.env.VITE_API_URL
const API_URL = '/api'

// ✅ LOGIN (form data)
export const loginAPI = (formData) =>
  axios.post(`${API_URL}/login`, formData, {
    withCredentials: true
  })

// ✅ REGISTER (form data)
export const registerAPI = (formData) =>
  axios.post(`${API_URL}/register`, formData)

export const isTakenAPI = (data) => 
  axios.post(`${API_URL}/register/check`, data);


export const verifyOTP = (data) => axios.post(`${API_URL}/verify`, data)

export const resendEmailOTP = (data) => axios.post(`${API_URL}/resend`, data)

export const meAPI = async (data) => {
  const res = await fetch(`${API_URL}/profile`, {
    method: 'PUT',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(data)
  });

  return await res.json();
};

// INTRA LOGIN
export const loginIntraAPI = (formData) =>
  axios.post(`${API_URL}/login/intra`, formData, {
    withCredentials: true
  })

export const registerIntraAPI = (body) =>
  axios.post(`${API_URL}/register/intra`, body, {
    withCredentials: true
  })

// export const registerIntraAPI = (body) =>{
//   const res = fetch(`${API_URL}/register/intra`, {
//     method: 'POST',
//     credentials: 'include',
//     headers: {
//       'Content-Type': 'application/json'
//     },
//     body: JSON.stringify(body)
//   })
//   return res
// }


export const logoutAPI = () => {
  axios.post(`${API_URL}/logout`,{"userId": 1},{
    withCredentials:true
  })
}

export const userAvatar = async (data) => {
  const res = await fetch(`${API_URL}/profile`, {
    method: 'PUT',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(data)
  });
  // console.log(await res.json());
  
  return await res.blob();
};