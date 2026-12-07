
import axios from "axios";

const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL,
  headers: {
    "Content-Type": "application/json",
    "X-Client-Type": "mobile",
  },
  timeout: 15000,
});

export default api;
