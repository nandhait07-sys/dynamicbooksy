import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";

const EMPTY_FORM = {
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

export default function AdminDashboard() {
  const [tab, setTab] = useState("services");
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadAll = async () => {
    try {
      const [sData, bData] = await Promise.all([
        apiRequest("/api/services/"),
        apiRequest("/api/bookings/"),
      ]);
      setServices(Array.isArray(sData) ? sData : sData.results || []);
      setBookings(Array.isArray(bData) ? bData : bData.results || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSaveService = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        capacity: Number(form.capacity),
      };
      if (editingId) {
        await apiRequest(`/api/services/${editingId}/`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setMessage("Service updated.");
      } else {
        await apiRequest("/api/services/", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setMessage("Service added.");
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const editService = (s) => {
    setEditingId(s.id);
    setForm({
      name: s.name,
      category: s.category,
      description: s.description || "",
      location: s.location || "",
      price: s.price,
      duration_or_unit: s.duration_or_unit || "per booking",
      capacity: s.capacity || 1,
      image_url: s.image_url || "",
      is_available: s.is_available,
    });
    window.scrollTo({ top: 180, behavior: "smooth" });
  };

  const deleteService = async (id) => {
    try {
      await apiRequest(`/api/services/${id}/`, { method: "DELETE" });
      setMessage("Service deleted.");
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const updateBookingStatus = async (id, status) => {
    setMessage("");
    setError("");
    try {
      await apiRequest(`/api/bookings/${id}/`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setMessage(`Booking #${id} marked as ${status}.`);
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteBooking = async (id) => {
    try {
      await apiRequest(`/api/bookings/${id}/`, { method: "DELETE" });
      setMessage("Booking deleted.");
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const pendingCount = bookings.filter((b) => b.status === "pending").length;
  const confirmedCount = bookings.filter((b) => b.status === "confirmed").length;

  return (
    <>
      <section className="page-banner">
        <h1>Admin Dashboard</h1>
        <p>Manage services (CRUD) and accept, reject, complete, or delete bookings.</p>
      </section>

      <main className="container">
        <div className="stats-row">
          <div className="stat-card"><span>Services</span><strong>{services.length}</strong></div>
          <div className="stat-card purple"><span>Bookings</span><strong>{bookings.length}</strong></div>
          <div className="stat-card"><span>Pending</span><strong>{pendingCount}</strong></div>
          <div className="stat-card purple"><span>Confirmed</span><strong>{confirmedCount}</strong></div>
        </div>

        <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
          <button className={tab === "services" ? "btn-gradient btn-sm" : "btn-outline"} onClick={() => setTab("services")}>
            Services ({services.length})
          </button>
          <button className={tab === "bookings" ? "btn-gradient btn-sm" : "btn-outline"} onClick={() => setTab("bookings")}>
            Bookings ({bookings.length})
          </button>
        </div>

        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        {tab === "services" ? (
          <>
            <section className="panel">
              <h2 style={{ marginTop: 0, color: "#31124b" }}>
                {editingId ? "Edit Service" : "Add Service"}
              </h2>
              <form onSubmit={handleSaveService}>
                <div className="form-grid">
                  <div className="field">
                    <label>Name</label>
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
                <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                  <label style={{ display: "flex", alignItems: "center", gap: "6px", fontWeight: 700 }}>
                    <input type="checkbox" checked={form.is_available} onChange={(e) => setForm({ ...form, is_available: e.target.checked })} />
                    Available
                  </label>
                  <button className="btn-gradient btn-sm" type="submit">
                    {editingId ? "Update Service" : "Add Service"}
                  </button>
                  {editingId && (
                    <button className="btn-outline" type="button" onClick={() => { setEditingId(null); setForm(EMPTY_FORM); }}>
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </section>

            <section className="panel table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Shop Owner</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {services.map((s) => (
                    <tr key={s.id}>
                      <td><strong>{s.name}</strong><div className="service-meta" style={{ margin: 0 }}>{s.location}</div></td>
                      <td>{s.category_display}</td>
                      <td>{s.owner_username || "—"}</td>
                      <td>₹{Number(s.price).toLocaleString("en-IN")}</td>
                      <td>{s.is_available ? "Available" : "Hidden"}</td>
                      <td style={{ display: "flex", gap: "6px" }}>
                        <button className="btn-outline btn-sm" onClick={() => editService(s)}>Edit</button>
                        <button className="btn-danger btn-sm" onClick={() => deleteService(s.id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </>
        ) : (
          <section className="panel table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Service</th>
                  <th>Shop Owner</th>
                  <th>Date / Slot</th>
                  <th>Guests</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td><strong>{b.username}</strong><div className="service-meta" style={{ margin: 0 }}>{b.contact_phone}</div></td>
                    <td>{b.service_name}</td>
                    <td>{b.shop_owner_username || "—"}</td>
                    <td>{b.booking_date} · {b.time_slot}</td>
                    <td>{b.guests}</td>
                    <td>₹{Number(b.total_price).toLocaleString("en-IN")}</td>
                    <td><span className={`badge badge-${b.status}`}>{b.status_display}</span></td>
                    <td style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                      {b.status !== "confirmed" && (
                        <button className="btn-gradient btn-sm" onClick={() => updateBookingStatus(b.id, "confirmed")}>
                          Accept
                        </button>
                      )}
                      {b.status !== "cancelled" && (
                        <button className="btn-outline btn-sm" onClick={() => updateBookingStatus(b.id, "cancelled")}>
                          Reject
                        </button>
                      )}
                      {b.status === "confirmed" && (
                        <button className="btn-outline btn-sm" onClick={() => updateBookingStatus(b.id, "completed")}>
                          Complete
                        </button>
                      )}
                      <button className="btn-danger btn-sm" onClick={() => deleteBooking(b.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </main>
    </>
  );
}
