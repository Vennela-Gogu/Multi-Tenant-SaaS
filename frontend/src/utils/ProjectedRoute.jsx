import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/login" />;
}

import React, { useEffect, useState } from "react";
import API from "../api";

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [filter, setFilter] = useState("");
  const [search, setSearch] = useState("");

  const fetchProjects = () => {
    API.get(`/projects?status=${filter}`).then(res => setProjects(res.data));
  };

  useEffect(() => {
    fetchProjects();
  }, [filter]);

  const deleteProject = (id) => {
    if(window.confirm("Are you sure?")) {
      API.delete(`/projects/${id}`).then(() => fetchProjects());
    }
  };

  return (
    <div className="p-4">
      <button className="bg-blue-500 text-white px-4 py-2 rounded mb-4">Create New Project</button>
      <input type="text" placeholder="Search by name" value={search} onChange={e => setSearch(e.target.value)} />
      <select onChange={e => setFilter(e.target.value)}>
        <option value="">All</option>
        <option value="active">Active</option>
        <option value="archived">Archived</option>
        <option value="completed">Completed</option>
      </select>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
        {projects.filter(p => p.name.toLowerCase().includes(search.toLowerCase())).map(p => (
          <div key={p.id} className="bg-white p-4 shadow rounded">
            <h3>{p.name}</h3>
            <p>{p.description?.substring(0,50)}...</p>
            <p>Status: {p.status}</p>
            <p>Tasks: {p.taskCount}</p>
            <p>Created by: {p.creatorName}</p>
            <button className="mr-2 bg-green-500 text-white px-2 py-1 rounded">Edit</button>
            <button className="bg-red-500 text-white px-2 py-1 rounded" onClick={() => deleteProject(p.id)}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}