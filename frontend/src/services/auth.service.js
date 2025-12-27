import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:3000/api", // change if needed
});

export const registerTenant = (data) =>
  API.post("/auth/register-tenant", data);

export const loginUser = (data) =>
  API.post("/auth/login", data);