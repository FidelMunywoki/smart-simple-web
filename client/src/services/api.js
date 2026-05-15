import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',  // updated for docker compatibility
});

API.interceptors.request.use((req) => {
  const token = localStorage.getItem('token');
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

export const login = (username, password) => API.post('/auth/login', { username, password });
export const getOrders = () => API.get('/orders');
export const createOrder = (orderData) => API.post('/orders', orderData);
export const updateOrderStatus = (orderId, status) => API.patch(`/orders/${orderId}/status`, { status });
export const deleteOrder = (orderId) => API.delete(`/orders/${orderId}`);
export const recordInspection = (inspectionData) => API.post('/inspections', inspectionData);
export const getInspections = (orderId) => API.get(`/inspections/order/${orderId}`);
export const getAnalytics = () => API.get('/inspections/analytics/summary');

export default API;