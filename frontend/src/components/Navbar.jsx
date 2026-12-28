import { Link, NavLink, useNavigate } from "react-router-dom";
import { clearAuthSession, getStoredUser } from "../api/client";

export default function Navbar() {
  const navigate = useNavigate();
  const user = getStoredUser();
  const isShop = user?.role === "shop";

  const handleLogout = () => {
    clearAuthSession();
    navigate("/login");
  };

  return (
    <header className="topbar-wrap">
      <div className="topbar-meta">
        <div className="topbar-meta-inner">
          <span>Barber Shop · Hotels · Function Halls</span>
          <div className="topbar-auth">
            {user ? (
              <>
                <span style={{ opacity: 0.9, marginRight: "10px" }}>
                  Hi, {user.username} ({user.is_staff ? "admin" : user.role || "user"})
                </span>
                <button type="button" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login">Login</Link>
                <span>|</span>
                <Link to="/register">Register</Link>
              </>
            )}
          </div>
        </div>
      </div>

      <nav className="navbar-main">
        <Link className="brand" to="/">
          <span className="brand-mark">B</span>
          BookEasy
        </Link>

        <div className="nav-menu">
          <NavLink to="/" end>
            Home
          </NavLink>
          {user && <NavLink to="/bookings">My Bookings</NavLink>}
          {(isShop || user?.is_staff) && <NavLink to="/shop">Shop Portal</NavLink>}
          {user?.is_staff && <NavLink to="/admin">Admin Panel</NavLink>}
          {!user && <NavLink to="/register">Shop Login / Register</NavLink>}
        </div>
      </nav>
    </header>
  );
}
