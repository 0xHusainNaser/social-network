import axios from 'axios'

// const API_URL = import.meta.env.VITE_API_URL
const API_URL = '/api'

export const createPostsAPI = (data) => {
  return axios.post(`${API_URL}/posts`, data, {
    withCredentials: true
  })
}

export const viewPostsAPI = ({ userId = 0, postId = 0, groupId = 0 } = {}) => {
  return axios({
    method: 'PUT',
    url: `${API_URL}/posts`,
    data: {userId,postId,groupId},
    withCredentials: true
  })
}
export const getPostImageAPI = async (postId) => {
  const res = await fetch(`${API_URL}/posts/images`, {
    method: 'PUT',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ postId })
  });

  return await res.blob();
};

export const deletePostAPI = (postId) => {
  return axios({
    method: 'delete',
    url: `${API_URL}/posts`,
    data: { postId },
    withCredentials: true,
    headers: {
      'Content-Type': 'application/json'
    }
  })
}