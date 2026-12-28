import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest, saveAuthSession } from "../api/client";

export default function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await apiRequest("/auth/login/", {
        method: "POST",
        body: JSON.stringify({ username: username.trim(), password }),
      });
      saveAuthSession(data);
      const role = data.user?.role;
      if (data.user?.is_staff || role === "admin") {
        navigate("/admin");
      } else if (role === "shop") {
        navigate("/shop");
      } else {
        navigate("/");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-shell">
      <section className="split-card">
        <aside className="split-aside">
          <div>
            <h2>Welcome back</h2>
            <p style={{ lineHeight: 1.7 }}>
              Sign in as a Customer, Shop Owner (Barber / Hotel / Hall), or Admin to manage reservations.
            </p>
          </div>
          <p style={{ fontSize: "0.78rem", textTransform: "uppercase" }}>BookEasy</p>
        </aside>

        <div className="auth-pane">
          <h2 style={{ margin: "0 0 6px", color: "#31124b" }}>Sign In</h2>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="username">Username</label>
              <input id="username" value={username} onChange={(e) => setUsername(e.target.value)} required />
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <button className="btn-gradient" style={{ width: "100%" }} disabled={loading}>
              {loading ? "Signing in..." : "Login"}
            </button>
          </form>
          <p style={{ textAlign: "center", marginTop: "18px" }}>
            New here? <Link to="/register" style={{ color: "#8d4fff", fontWeight: 700 }}>Register User / Shop</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
