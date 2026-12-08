import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("customer");

  const handleSubmit = (e) => {
    e.preventDefault();

    // TEMPORARY: simulates a successful login so routing and context can be tested.
    // Later task: replace with a real call to POST /api/v1/auth/login.
    login({
      customer: { name: email.split("@")[0] || "User", email },
      token: "demo-token",
      role,
    });
    navigate("/my-parcels");
  };

  return (
    <section className="card form-card">
      <h2>Log in</h2>
      <form onSubmit={handleSubmit} className="form">
        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        <label>
          Role (demo only)
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="customer">Customer</option>
            <option value="agent">Delivery agent</option>
            <option value="admin">Admin</option>
          </select>
        </label>
        <button type="submit" className="btn">
          Log in
        </button>
      </form>
    </section>
  );
}
