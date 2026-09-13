export interface ApiError {
  message: string;
  errors?: Array<{ field: string; message: string }>;
}

export class ApiException extends Error {
  errors?: Array<{ field: string; message: string }>;
  status: number;

  constructor(message: string, status: number, errors?: Array<{ field: string; message: string }>) {
    super(message);
    this.name = "ApiException";
    this.status = status;
    this.errors = errors;
  }
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    ...options,
  });

  const contentType = response.headers.get("content-type");
  const isJson = contentType && contentType.includes("application/json");
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    const errorMsg = data?.message || `Lỗi yêu cầu: ${response.statusText}`;
    throw new ApiException(errorMsg, response.status, data?.errors);
  }

  return data as T;
}

export const api = {
  get: <T>(url: string) => request<T>(url, { method: "GET" }),
  post: <T>(url: string, body: any) =>
    request<T>(url, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  put: <T>(url: string, body: any) =>
    request<T>(url, {
      method: "PUT",
      body: JSON.stringify(body),
    }),
  delete: <T>(url: string) => request<T>(url, { method: "DELETE" }),
};
