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

export const verifyOTP = (data) => axios.post(`${API_URL}/verify`, data)

export const resendEmailOTP = (data) => axios.post(`${API_URL}/resend`, data)

export const meAPI = async (data) => {
  const response = await axios.get(`${API_URL}/profile`, data, {
    withCredentials: true
  })

  return response.data
}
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