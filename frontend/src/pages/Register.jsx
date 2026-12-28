import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest, saveAuthSession } from "../api/client";

export default function Register() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user");
  const [shopName, setShopName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await apiRequest("/auth/register/", {
        method: "POST",
        body: JSON.stringify({
          username: username.trim(),
          email: email.trim(),
          password,
          role,
          shop_name: shopName.trim(),
        }),
      });
      saveAuthSession(data);
      navigate(role === "shop" ? "/shop" : "/");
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
            <h2>Join BookEasy</h2>
            <p style={{ lineHeight: 1.7 }}>
              Register as a Customer to book services, or as a Shop Owner to list services and accept bookings.
            </p>
          </div>
          <p style={{ fontSize: "0.78rem", textTransform: "uppercase" }}>BookEasy</p>
        </aside>

        <div className="auth-pane">
          <h2 style={{ margin: "0 0 6px", color: "#31124b" }}>Create Account</h2>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="role">Account Type</label>
              <select id="role" value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="user">Customer</option>
                <option value="shop">Shop Owner (Barber / Hotel / Hall)</option>
              </select>
            </div>
            {role === "shop" && (
              <div className="field">
                <label htmlFor="shopName">Shop / Venue Name</label>
                <input
                  id="shopName"
                  placeholder="e.g. Royal Cuts Studio"
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  required
                />
              </div>
            )}
            <div className="field">
              <label htmlFor="username">Username</label>
              <input id="username" value={username} onChange={(e) => setUsername(e.target.value)} required />
            </div>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <button className="btn-gradient" style={{ width: "100%" }} disabled={loading}>
              {loading ? "Creating account..." : "Register"}
            </button>
          </form>
          <p style={{ textAlign: "center", marginTop: "18px" }}>
            Already registered? <Link to="/login" style={{ color: "#8d4fff", fontWeight: 700 }}>Sign in</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
