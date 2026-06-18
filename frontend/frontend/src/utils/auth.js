export const TOKEN_KEY = "fund_portal_token";
export const USER_KEY = "fund_portal_user";
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || "";

async function request(path, options = {}) {
  const token = localStorage.getItem(TOKEN_KEY);
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers
  });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Request failed with status ${response.status}`);
  }

  return data;
}

export function setAuthSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getSession() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser() {
  const raw = localStorage.getItem(USER_KEY);
  return raw ? JSON.parse(raw) : null;
}

export async function login(email, password) {
  const data = await request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password })
  });
  setAuthSession(data.token, data.user);
  return data;
}

export async function signup(payload) {
  const data = await request("/auth/signup", {
    method: "POST",
    body: JSON.stringify(payload)
  });
  setAuthSession(data.token, data.user);
  return data;
}

export const api = {
  me: () => request("/api/me"),
  leaderboard: () => request("/api/leaderboard"),
  campaign: referralCode => request(`/api/campaign/${referralCode}`),
  donate: payload => request("/api/donations", {
    method: "POST",
    body: JSON.stringify(payload)
  }),
  withdraw: payload => request("/api/withdrawals", {
    method: "POST",
    body: JSON.stringify(payload)
  }),
  claimReward: title => request("/api/rewards/claim", {
    method: "POST",
    body: JSON.stringify({ title })
  }),
  adminReview: adminPin => request(`/api/admin/review?adminPin=${encodeURIComponent(adminPin)}`),
  updateDonationStatus: (id, adminPin, status) => request(`/api/admin/donations/${id}/status`, {
    method: "POST",
    body: JSON.stringify({ adminPin, status })
  }),
  updateWithdrawalStatus: (id, adminPin, status, adminNote = "") => request(`/api/admin/withdrawals/${id}/status`, {
    method: "POST",
    body: JSON.stringify({ adminPin, status, adminNote })
  }),
  updateRewardStatus: (id, adminPin, status) => request(`/api/admin/rewards/${id}/status`, {
    method: "POST",
    body: JSON.stringify({ adminPin, status })
  })
};
