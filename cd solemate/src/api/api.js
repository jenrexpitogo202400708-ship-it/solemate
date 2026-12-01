
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";

export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem("solemate_token");

  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
    signal: options.signal,
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      result?.error?.message || "Something went wrong."
    );

    error.status = response.status;
    error.code = result?.error?.code;
    error.details = result?.error?.details;

    throw error;
  }

  return result;
}

export const productAPI = {
  getAll: (params = "") =>
    apiRequest(`/products${params ? `?${params}` : ""}`),

  getOne: (id) => apiRequest(`/products/${id}`),
};

export const authAPI = {
  login: (data) =>
    apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  register: (data) =>
    apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

export const cartAPI = {
  get: () => apiRequest("/cart"),

  sync: (items) =>
    apiRequest("/cart", {
      method: "PUT",
      body: JSON.stringify({ items }),
    }),
};

export const orderAPI = {
  getAll: () => apiRequest("/orders"),

  getOne: (id) => apiRequest(`/orders/${id}`),

  checkout: (data, idempotencyKey) =>
    apiRequest("/checkout", {
      method: "POST",
      headers: {
        "Idempotency-Key": idempotencyKey,
      },
      body: JSON.stringify(data),
    }),
};

export const aiAPI = {
  discover: (prompt) =>
    apiRequest("/ai-assistant", {
      method: "POST",
      body: JSON.stringify({ prompt }),
    }),
};
