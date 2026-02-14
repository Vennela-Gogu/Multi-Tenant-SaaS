import API from "../api";

export const getProjectTasks = (projectId, params = {}) => {
  const queryParams = new URLSearchParams();
  if (params.status) queryParams.append("status", params.status);
  if (params.priority) queryParams.append("priority", params.priority);
  if (params.assignedTo) queryParams.append("assignedTo", params.assignedTo);
  
  const queryString = queryParams.toString();
  return API.get(`/projects/${projectId}/tasks${queryString ? `?${queryString}` : ""}`);
};

export const getMyTasks = (params = {}) => {
  const queryParams = new URLSearchParams();
  if (params.status) queryParams.append("status", params.status);
  
  const queryString = queryParams.toString();
  return API.get(`/tasks/me${queryString ? `?${queryString}` : ""}`);
};

export const createTask = (projectId, data) => {
  return API.post(`/projects/${projectId}/tasks`, data);
};

export const updateTask = (taskId, data) => {
  return API.put(`/tasks/${taskId}`, data);
};

export const updateTaskStatus = (taskId, status) => {
  return API.patch(`/tasks/${taskId}/status`, { status });
};

export const deleteTask = (taskId) => {
  return API.delete(`/tasks/${taskId}`);
};
