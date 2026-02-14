import API from "../api";

export const getProjects = (params = {}) => {
  const queryParams = new URLSearchParams();
  if (params.status) queryParams.append("status", params.status);
  if (params.search) queryParams.append("search", params.search);
  if (params.page) queryParams.append("page", params.page);
  if (params.limit) queryParams.append("limit", params.limit);
  
  const queryString = queryParams.toString();
  return API.get(`/projects${queryString ? `?${queryString}` : ""}`);
};

export const getProject = (projectId) => {
  // If endpoint doesn't exist, try to get from projects list and filter
  return API.get(`/projects/${projectId}`).catch(async () => {
    // Fallback: get all projects and find the one we need
    const response = await getProjects();
    const projects = response.data?.data?.projects || response.data?.projects || [];
    const project = projects.find(p => p.id === parseInt(projectId));
    if (project) {
      return { data: { data: project, success: true } };
    }
    throw new Error("Project not found");
  });
};

export const createProject = (data) => {
  // Try /api/projects first, fallback to /api/tenants/:tenantId/projects
  return API.post("/projects", data).catch(async () => {
    const user = JSON.parse(localStorage.getItem("user") || sessionStorage.getItem("user") || "{}");
    const tenantId = user.tenantId || user.tenant_id;
    if (tenantId) {
      return API.post(`/tenants/${tenantId}/projects`, data);
    }
    throw new Error("Cannot create project: tenant ID not found");
  });
};

export const updateProject = (projectId, data) => {
  return API.put(`/projects/${projectId}`, data);
};

export const deleteProject = (projectId) => {
  return API.delete(`/projects/${projectId}`);
};
