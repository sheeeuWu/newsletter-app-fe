import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000";

const api = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
});

// Auth token injection
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("auth_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response error handling
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("auth_token");
      if (!window.location.pathname.includes("/login")) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(err);
  },
);

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authAPI = {
  login: (data) => api.post("/users/login", data),

  register: (data) => api.post("/users/register", data),

  logout: () => api.post("/users/logout"),

  getProfile: (id) => api.get(`/users/profile/${id}`),
};

// ─── Lists ───────────────────────────────────────────────────────────────────
export const listsAPI = {
  getAll: (organizationId) => api.get("/lists", { params: { organizationId } }),

  create: (data) => api.post("/lists", data),

  update: (id, data) => api.put(`/lists/${id}`, data),

  delete: (id) => api.delete(`/lists/${id}`),

  importCSV: (listId, formData) =>
    api.post(`/lists/${listId}/import-csv`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  segment: (listId, filters) => api.post(`/lists/${listId}/segment`, filters),
};

// ─── Subscribers ─────────────────────────────────────────────────────────────
export const subscribersAPI = {
  getAll: (page = 1, limit = 10, organizationId) =>
    api.get(`/subscribers?page=${page}&limit=${limit}&organizationId=${organizationId}`),

  create: (data) => api.post("/subscribers", data),

  update: (id, data) => api.put(`/subscribers/${id}`, data),
};

// ─── Custom Fields ───────────────────────────────────────────────────────────
export const customFieldsAPI = {
  getAll: (listId) => api.get(`/lists/${listId}/fields`),
  create: (listId, data) => api.post(`/lists/${listId}/fields`, data),
  update: (listId, fieldId, data) =>
    api.put(`/lists/${listId}/fields/${fieldId}`, data),
  delete: (listId, fieldId) => api.delete(`/lists/${listId}/fields/${fieldId}`),
};

// ─── Segments ────────────────────────────────────────────────────────────────
export const segmentsAPI = {
  getAll: (listId) => api.get(`/lists/${listId}/segments`),
  getById: (listId, segId) => api.get(`/lists/${listId}/segments/${segId}`),
  create: (listId, data) => api.post(`/lists/${listId}/segments`, data),
  update: (listId, segId, data) =>
    api.put(`/lists/${listId}/segments/${segId}`, data),
  delete: (listId, segId) => api.delete(`/lists/${listId}/segments/${segId}`),
};

// ─── Campaigns ───────────────────────────────────────────────────────────────
export const campaignsAPI = {
  getAll:  ()             => api.get('/campaigns'),
  create:  (data)         => api.post('/campaigns', data),
  send:    (id, filters)  => api.post(`/campaigns/${id}/send`, filters),
  update: (id, data) => api.patch(`/campaigns/${id}`, data),
};

// ─── Templates ───────────────────────────────────────────────────────────────
export const templatesAPI = {
  //No backend stucture
  // getAll: () => api.get("/templates"),
  // getById: (id) => api.get(`/templates/${id}`),
  // create: (data) => api.post("/templates", data),
  // update: (id, data) => api.put(`/templates/${id}`, data),
  // delete: (id) => api.delete(`/templates/${id}`),
};

// ─── Automation ──────────────────────────────────────────────────────────────
export const automationAPI = {
  getAll: () => api.get("/automations"),
  getById: (id) => api.get(`/automations/${id}`),
  create: (data) => api.post("/automations", data),
  update: (id, data) => api.put(`/automations/${id}`, data),
  delete: (id) => api.delete(`/automations/${id}`),
  toggle: (id) => api.post(`/automations/${id}/toggle`),
};

// ─── RSS Campaigns ───────────────────────────────────────────────────────────
export const rssAPI = {
  getAll: () => api.get("/rss-campaigns"),
  create: (data) => api.post("/rss-campaigns", data),
  update: (id, data) => api.put(`/rss-campaigns/${id}`, data),
  delete: (id) => api.delete(`/rss-campaigns/${id}`),
  fetchPreview: (url) => api.post("/rss-campaigns/preview", { url }),
};

// ─── SMTP Settings ───────────────────────────────────────────────────────────
export const smtpAPI = {
  get: () => api.get("/settings/smtp"),
  update: (data) => api.put("/settings/smtp", data),
  test: (data) => api.post("/settings/smtp/test", data),
};

// ─── Dashboard ───────────────────────────────────────────────────────────────
export const dashboardAPI = {
  getStats: () => api.get("/dashboard/stats"),
  getChartData: () => api.get("/dashboard/chart"),
  getRecentActivity: () => api.get("/dashboard/activity"),
};

// ─── Organizations ─────────────────────────────────────────────────────────────
export const organizationsAPI = {
  getAll: () => api.get("/organizations"),
  create: (data) => api.post("/organizations", data),
};

// ─── Emails Send ─────────────────────────────────────
export const emailsAPI = {
  send: (data) => api.post('/emails/send', data), // { to, subject, text }
};

// ─── Update User ─────────────────────────────────────
export const userAPI = {
  updateProfile: (id, data) =>
    api.patch(`/users/profile/${id}`, data),
};

export default api;
