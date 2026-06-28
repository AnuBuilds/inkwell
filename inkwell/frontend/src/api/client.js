const BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

function getToken() {
  return localStorage.getItem('inkwell_token');
}

async function request(method, path, body) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed.');
  return data;
}

export const api = {
  // Auth
  register: (body) => request('POST', '/auth/register', body),
  login:    (body) => request('POST', '/auth/login', body),
  me:       ()     => request('GET',  '/auth/me'),

  // Posts
  getPosts:    ()         => request('GET',    '/posts'),
  getPost:     (id)       => request('GET',    `/posts/${id}`),
  createPost:  (body)     => request('POST',   '/posts', body),
  updatePost:  (id, body) => request('PUT',    `/posts/${id}`, body),
  deletePost:  (id)       => request('DELETE', `/posts/${id}`),

  // Comments
  getComments:   (postId)       => request('GET',    `/posts/${postId}/comments`),
  createComment: (postId, body) => request('POST',   `/posts/${postId}/comments`, body),
  deleteComment: (postId, id)   => request('DELETE', `/posts/${postId}/comments/${id}`),
};
