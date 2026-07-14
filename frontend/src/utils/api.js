import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

// 请求拦截器：自动附加 token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('blog_admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 响应拦截器：401 时跳转登录
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('blog_admin_token');
      localStorage.removeItem('blog_admin_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;
