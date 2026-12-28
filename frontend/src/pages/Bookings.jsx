import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";

export default function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBookings = async () => {
    setLoading(true);
    try {
      const data = await apiRequest("/api/bookings/");
      setBookings(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const cancelBooking = async (id) => {
    try {
      await apiRequest(`/api/bookings/${id}/`, {
        method: "PATCH",
        body: JSON.stringify({ status: "cancelled" }),
      });
      loadBookings();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <section className="page-banner">
        <h1>My Bookings</h1>
        <p>Track shop approvals and manage your reservations.</p>
      </section>

      <main className="container">
        {error && <div className="alert alert-error">{error}</div>}
        <div className="panel table-wrap">
          {loading ? (
            <p>Loading bookings...</p>
          ) : bookings.length === 0 ? (
            <p style={{ textAlign: "center" }}>No reservations yet.</p>
          ) : (
            <table>
              <thead>
                <tr>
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
                    <td><strong>{b.service_name}</strong></td>
                    <td>{b.booking_date} · {b.time_slot}</td>
                    <td>{b.guests}</td>
                    <td>₹{Number(b.total_price).toLocaleString("en-IN")}</td>
                    <td><span className={`badge badge-${b.status}`}>{b.status_display}</span></td>
                    <td>
                      {b.status === "pending" && (
                        <button className="btn-danger btn-sm" onClick={() => cancelBooking(b.id)}>
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </>
  );
}
