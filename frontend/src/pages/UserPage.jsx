import React, { useEffect, useState } from "react";
import axios from "../api/axios";
import UserModal from "../components/UserModal";

const UsersPage = () => {
  const [users, setUsers] = useState([]);
  const [showUserModal, setShowUserModal] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    const res = await axios.get("/api/tenants/1/users"); // replace 1 with tenantId from JWT
    setUsers(res.data.data.users);
  };

  return (
    <div>
      <button onClick={() => setShowUserModal(true)}>Add User</button>
      <table>
        <thead>
          <tr>
            <th>Full Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map(u => (
            <tr key={u.id}>
              <td>{u.full_name}</td>
              <td>{u.email}</td>
              <td>{u.role}</td>
              <td>{u.is_active ? "Active" : "Inactive"}</td>
              <td>
                {/* Edit/Delete buttons */}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showUserModal && (
        <UserModal
          onClose={() => setShowUserModal(false)}
          onUserCreated={fetchUsers}
        />
      )}
    </div>
  );
};

export default UsersPage;