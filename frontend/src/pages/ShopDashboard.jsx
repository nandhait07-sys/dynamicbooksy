import { useEffect, useState } from "react";
import { apiRequest, getStoredUser } from "../api/client";

const EMPTY_SERVICE = {
  name: "",
  category: "barber",
  description: "",
  location: "",
  price: "",
  duration_or_unit: "per booking",
  capacity: 1,
  image_url: "",
  is_available: true,
};

export default function ShopDashboard() {
  const user = getStoredUser();
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState(EMPTY_SERVICE);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadShopData = async () => {
    try {
      const [sData, bData] = await Promise.all([
        apiRequest("/api/services/?mine=true"),
        apiRequest("/api/bookings/"),
      ]);
      const svcList = Array.isArray(sData) ? sData : sData.results || [];
      const bkList = Array.isArray(bData) ? bData : bData.results || [];
      setServices(svcList);
      setBookings(
        user?.is_staff
          ? bkList
          : bkList.filter((b) => b.shop_owner_username === user?.username)
      );
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadShopData();
  }, []);

  const addShopService = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    try {
      await apiRequest("/api/services/", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          price: Number(form.price),
          capacity: Number(form.capacity),
        }),
      });
      setForm(EMPTY_SERVICE);
      setMessage("Service added to your shop.");
      loadShopData();
    } catch (err) {
      setError(err.message);
    }
  };

  const updateStatus = async (id, status) => {
    setMessage("");
    setError("");
    try {
      await apiRequest(`/api/bookings/${id}/`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setMessage(`Booking #${id} marked as ${status}.`);
      loadShopData();
    } catch (err) {
      setError(err.message);
    }
  };

  const pendingCount = bookings.filter((b) => b.status === "pending").length;
  const confirmedCount = bookings.filter((b) => b.status === "confirmed").length;

  return (
    <>
      <section className="page-banner">
        <h1>Shop Owner Portal</h1>
        <p>
          {user?.shop_name ? `${user.shop_name} · ` : ""}
          Accept, reject, or complete customer bookings for your services.
        </p>
      </section>

      <main className="container">
        <div className="stats-row">
          <div className="stat-card"><span>My Services</span><strong>{services.length}</strong></div>
          <div className="stat-card purple"><span>Incoming Bookings</span><strong>{bookings.length}</strong></div>
          <div className="stat-card"><span>Pending</span><strong>{pendingCount}</strong></div>
          <div className="stat-card purple"><span>Accepted</span><strong>{confirmedCount}</strong></div>
        </div>

        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        <section className="panel table-wrap">
          <h2 style={{ marginTop: 0, color: "#31124b" }}>Incoming Bookings</h2>
          {bookings.length === 0 ? (
            <p>No incoming bookings for your shop yet.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Service</th>
                  <th>Date & Slot</th>
                  <th>Guests</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <strong>{b.username}</strong>
                      <div className="service-meta" style={{ margin: 0 }}>{b.contact_phone}</div>
                    </td>
                    <td>{b.service_name}</td>
                    <td>{b.booking_date} · {b.time_slot}</td>
                    <td>{b.guests}</td>
                    <td>₹{Number(b.total_price).toLocaleString("en-IN")}</td>
                    <td><span className={`badge badge-${b.status}`}>{b.status_display}</span></td>
                    <td style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                      {b.status !== "confirmed" && (
                        <button className="btn-gradient btn-sm" onClick={() => updateStatus(b.id, "confirmed")}>
                          Accept
                        </button>
                      )}
                      {b.status !== "cancelled" && (
                        <button className="btn-outline btn-sm" onClick={() => updateStatus(b.id, "cancelled")}>
                          Reject
                        </button>
                      )}
                      {b.status === "confirmed" && (
                        <button className="btn-outline btn-sm" onClick={() => updateStatus(b.id, "completed")}>
                          Complete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="panel">
          <h2 style={{ marginTop: 0, color: "#31124b" }}>Add Service Under My Shop</h2>
          <form onSubmit={addShopService}>
            <div className="form-grid">
              <div className="field">
                <label>Service Name</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div className="field">
                <label>Category</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  <option value="barber">Barber Shop</option>
                  <option value="hotel">Hotels</option>
                  <option value="hall">Function Halls</option>
                </select>
              </div>
              <div className="field">
                <label>Location</label>
                <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
              </div>
              <div className="field">
                <label>Price (₹)</label>
                <input type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
              </div>
              <div className="field">
                <label>Duration / Unit</label>
                <input value={form.duration_or_unit} onChange={(e) => setForm({ ...form, duration_or_unit: e.target.value })} />
              </div>
              <div className="field">
                <label>Capacity</label>
                <input type="number" min="1" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} />
              </div>
            </div>
            <div className="field">
              <label>Image URL</label>
              <input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} />
            </div>
            <div className="field">
              <label>Description</label>
              <textarea rows="2" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <button className="btn-gradient btn-sm" type="submit">Add Shop Service</button>
          </form>
        </section>
      </main>
    </>
  );
}
