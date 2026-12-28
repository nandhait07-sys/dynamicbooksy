import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Bookings from "./pages/Bookings";
import ShopDashboard from "./pages/ShopDashboard";
import { getStoredUser } from "./api/client";

function PrivateRoute({ children, shopOnly = false }) {
  const user = getStoredUser();
  if (!user) return <Navigate to="/login" replace />;
  if (shopOnly && user.role !== "shop") return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/bookings" element={<PrivateRoute><Bookings /></PrivateRoute>} />
        <Route
          path="/shop"
          element={
            <PrivateRoute shopOnly>
              <ShopDashboard />
            </PrivateRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <footer className="site-footer">
        BookEasy &copy; 2026 Â· Barber Shop, Hotels &amp; Function Halls
      </footer>
    </BrowserRouter>
  );
}

