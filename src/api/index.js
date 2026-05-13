import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

export const submitAudit = (data) => api.post("/audit/submit", data);
export const getReport = (publicId) => api.get(`/report/${publicId}`);
export const saveLeadDetails = (publicId, data) => api.patch(`/report/${publicId}/lead`, data);
export const getStats = () => api.get("/stats");
export const getReviews = () => api.get("/reviews");
export const submitReview = (data) => api.post("/reviews", data);
