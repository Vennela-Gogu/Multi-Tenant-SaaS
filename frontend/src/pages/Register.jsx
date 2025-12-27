import { useState } from "react";
import { registerTenant } from "../services/auth.service";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    organizationName: "",
    subdomain: "",
    adminEmail: "",
    adminFullName: "",
    password: "",
    confirmPassword: "",
    terms: false,
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.terms) return setError("Accept terms & conditions");
    if (form.password !== form.confirmPassword)
      return setError("Passwords do not match");

    try {
      setLoading(true);
      await registerTenant({
        organizationName: form.organizationName,
        subdomain: form.subdomain,
        adminEmail: form.adminEmail,
        adminFullName: form.adminFullName,
        password: form.password,
      });
      alert("Registration successful");
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Register Tenant</h2>

      <input name="organizationName" placeholder="Organization Name" onChange={handleChange} required />
      <input name="subdomain" placeholder="Subdomain" onChange={handleChange} required />
      <small>{form.subdomain}.yourapp.com</small>

      <input name="adminEmail" type="email" placeholder="Admin Email" onChange={handleChange} required />
      <input name="adminFullName" placeholder="Admin Full Name" onChange={handleChange} required />
      <input name="password" type="password" placeholder="Password" onChange={handleChange} required />
      <input name="confirmPassword" type="password" placeholder="Confirm Password" onChange={handleChange} required />

      <label>
        <input type="checkbox" name="terms" onChange={handleChange} /> Accept Terms
      </label>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <button disabled={loading}>
        {loading ? "Registering..." : "Register"}
      </button>
    </form>
  );
}