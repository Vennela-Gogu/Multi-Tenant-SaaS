export default function Dashboard() {
  return <h1>Dashboard – Protected</h1>;
}
import React, { useState } from "react";

export default function Navbar({ user }) {
  const [open, setOpen] = useState(false);

  return (
    <nav className="bg-white shadow p-4 flex justify-between items-center">
      <div className="text-xl font-bold">Partnr</div>
      
      <ul className="hidden md:flex gap-4">
        <li>Dashboard</li>
        <li>Projects</li>
        {["tenant_admin", "super_admin"].includes(user.role) && <li>Tasks</li>}
        {user.role === "tenant_admin" && <li>Users</li>}
        {user.role === "super_admin" && <li>Tenants</li>}
      </ul>

      <div className="relative">
        <button onClick={() => setOpen(!open)}>
          {user.name} ({user.role})
        </button>
        {open && (
          <div className="absolute right-0 mt-2 bg-white shadow rounded">
            <div className="p-2 hover:bg-gray-100 cursor-pointer">Profile</div>
            <div className="p-2 hover:bg-gray-100 cursor-pointer">Settings</div>
            <div className="p-2 hover:bg-gray-100 cursor-pointer">Logout</div>
          </div>
        )}
      </div>
    </nav>
  );
}