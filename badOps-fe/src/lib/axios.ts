import axios, {
  AxiosError,
  AxiosInstance,
  InternalAxiosRequestConfig,
  AxiosResponse,
} from "axios";

export interface ApiErrorResponse {
  message?: string;
  error?: string;
  statusCode?: number;
}

const baseURL: string =
  (import.meta.env.VITE_API_URL as string | undefined) || "http://localhost:5000/api";

export const apiClient: AxiosInstance = axios.create({
  baseURL,
  timeout: 60000, // 60s timeout to safeguard against Render cold starts
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Request interceptor
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
    // Extensible for Auth Tokens or custom trace headers if needed
    return config;
  },
  (error: unknown) => {
    return Promise.reject(error);
  }
);

// Response interceptor
apiClient.interceptors.response.use(
  (response: AxiosResponse): AxiosResponse => {
    return response;
  },
  (error: AxiosError<ApiErrorResponse>) => {
    const errorMsg: string =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      "Đã có lỗi xảy ra trong quá trình xử lý";

    // Custom normalized error object
    const normalizedError = new Error(errorMsg);
    return Promise.reject(normalizedError);
  }
);

export default apiClient;
