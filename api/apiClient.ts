import { getToken } from "@/services/storage";

const BASE_URL = process.env.EXPO_PUBLIC_API_URL;
const TIMEOUT = 10000;

type RequestConfig = {
  headers?: Record<string, string>;
};

export class ApiError extends Error {
  response: { data: any; status: number };

  constructor(message: string, status: number, data: any) {
    super(message);
    this.response = { data, status };
  }
}

const request = async (
  method: string,
  url: string,
  body?: unknown,
  config: RequestConfig = {},
) => {
  const token = await getToken();
  const isFormData = body instanceof FormData;

  const headers: Record<string, string> = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...config.headers,
  };

  if (isFormData) {
    delete headers["Content-Type"];
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT);

  let response: Response;

  try {
    response = await fetch(`${BASE_URL}${url}`, {
      method,
      headers,
      body: isFormData
        ? (body as FormData)
        : body !== undefined
          ? JSON.stringify(body)
          : undefined,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeoutId);
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      data?.message || response.statusText,
      response.status,
      data,
    );
  }

  return { data };
};

const apiClient = {
  get: (url: string, config?: RequestConfig) =>
    request("GET", url, undefined, config),

  post: (url: string, body?: unknown, config?: RequestConfig) =>
    request("POST", url, body, config),

  put: (url: string, body?: unknown, config?: RequestConfig) =>
    request("PUT", url, body, config),

  delete: (url: string, config?: RequestConfig) =>
    request("DELETE", url, undefined, config),
};

export default apiClient;
