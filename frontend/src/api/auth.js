import axios from 'axios'

const BASE_URL = import.meta.env.VITE_BASE_URL


// ✅ LOGIN (form data)
export const loginAPI = (formData) =>
  axios.post(`${BASE_URL}/login`, formData, {
    withCredentials: true
  })

// ✅ REGISTER (form data)
export const registerAPI = (formData) =>
  axios.post(`${BASE_URL}/register`, formData)

export const verifyOTP = (data) => axios.post(`${BASE_URL}/verify`, data)

export const resendEmailOTP = (data) => axios.post(`${BASE_URL}/resend`, data)

export const meAPI = async () => {
  const response = await fetch(`${BASE_URL}/profile`, {
    method: 'GET',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      userId: 0,
      avatar: false
    })
  })

  if (!response.ok) {
    throw new Error('Failed to fetch user')
  }

  return response.json()
}

// INTRA LOGIN
export const loginIntraAPI = (formData) =>
  axios.post(`${BASE_URL}/login/intra`, formData, {
    withCredentials: true
  })

// export const registerIntraAPI = (body) =>
//   axios.post(`${BASE_URL}/register/intra`, body, {
//     withCredentials: true
//   })

export const registerIntraAPI = (body) =>{
  console.log(BASE_URL)
  fetch(`${BASE_URL}/register/intra`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  })
}