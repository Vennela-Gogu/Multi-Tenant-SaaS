import API from "../api";

export const getTenantUsers = (tenantId, params = {}) => {
  const queryParams = new URLSearchParams();
  if (params.role) queryParams.append("role", params.role);
  if (params.search) queryParams.append("search", params.search);
  
  const queryString = queryParams.toString();
  return API.get(`/tenants/${tenantId}/users${queryString ? `?${queryString}` : ""}`);
};

export const createUser = (tenantId, data) => {
  return API.post(`/tenants/${tenantId}/users`, data);
};

export const updateUser = (userId, data) => {
  return API.put(`/users/${userId}`, data);
};

export const deleteUser = (userId) => {
  return API.delete(`/users/${userId}`);
};
