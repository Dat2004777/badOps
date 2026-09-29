import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const data = error.response?.data;
    let message = data?.error || data?.message || error.message || 'Lỗi kết nối máy chủ';
    if (data?.errors && Array.isArray(data.errors) && data.errors.length > 0) {
      const details = data.errors.map((e: any) => e.message || `${e.field}: lỗi`).join(', ');
      message = `${data.message ? data.message + ': ' : ''}${details}`;
    }
    return Promise.reject(new Error(message));
  }
);
