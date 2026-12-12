import axios from "axios";
import Cookies from "js-cookie";

// Admin backend (same one the admin panel uses)
export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  "http://localhost:4000"
).replace(/\/$/, "");

// In the browser go through the website's own /api/store (proxied to the backend by next.config.mjs);
// on the server call the backend directly.
const store = axios.create({
  baseURL: typeof window === "undefined" ? `${API_BASE_URL}/api/store` : "/api/store",
  timeout: 20000,
});

// Attach logged-in customer token (if any)
store.interceptors.request.use((config) => {
  const token = typeof window !== "undefined" ? Cookies.get("customer_token") : null;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const apiMessage = (err, fallback = "Something went wrong") =>
  err?.response?.data?.errors?.[0] || err?.response?.data?.message || fallback;

// ---------- Catalog ----------
/** Products of a collection / category slug ("all" for everything) */
export const getProducts = async ({ collection = "all", search, limit = 250, sort } = {}) => {
  const { data } = await store.post("/products", { collection, search, limit, sort });
  return data; // { collection, products, pagination }
};

export const getProduct = async (handle) => {
  const { data } = await store.get(`/products/${encodeURIComponent(handle)}`);
  return data; // { product, related }
};

export const getBanners = async () => (await store.get("/banners")).data.banners || [];
export const getTestimonials = async () => (await store.get("/testimonials")).data.testimonials || [];

// ---------- Checkout ----------
export const validateCoupon = async (code, orderAmount) =>
  (await store.post("/coupon/validate", { code, orderAmount })).data;

export const placeOrder = async (payload) => (await store.post("/orders", payload)).data.result;

// ---------- Razorpay ----------
export const createRazorpayOrder = async (payload) => (await store.post("/payments/razorpay/order", payload)).data;
export const verifyRazorpayPayment = async (data) => (await store.post("/payments/razorpay/verify", data)).data.result;
export const cancelRazorpayOrder = async (razorpay_order_id, reason) =>
  (await store.post("/payments/razorpay/cancel", { razorpay_order_id, reason })).data;

// Loads Razorpay's checkout script once
export const loadRazorpay = () =>
  new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

// ---------- Customer account ----------
export const loginCustomer = async (email, password) => {
  const { data } = await store.post("/auth/login", { email, password });
  return data; // { token, result }
};

export const registerCustomer = async ({ name, email, password }) =>
  (await store.post("/auth/register", { name, email, password, confirmpassword: password })).data;

export const requestPasswordOtp = async (email) => (await store.post("/auth/forgot-password", { email })).data;
export const resetPasswordWithOtp = async ({ email, otp, newPassword }) =>
  (await store.post("/auth/reset-password", { email, otp, newPassword })).data;

export const getMe = async () => (await store.post("/auth/me")).data.data;
export const getMyOrders = async () => (await store.post("/my-orders")).data.orders || [];

export default store;
