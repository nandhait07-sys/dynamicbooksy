import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest, getStoredUser } from "../api/client";

const CATEGORIES = [
  { key: "all", label: "All Services" },
  { key: "barber", label: "Barber Shop" },
  { key: "hotel", label: "Hotels" },
  { key: "hall", label: "Function Halls" },
];

const FALLBACK_IMAGES = {
  barber: "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=900",
  hotel: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=900",
  hall: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=900",
};

export default function Home() {
  const navigate = useNavigate();
  const user = getStoredUser();
  const [services, setServices] = useState([]);
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [searchDate, setSearchDate] = useState(new Date().toISOString().split("T")[0]);
  const [searchGuests, setSearchGuests] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [bookingMessage, setBookingMessage] = useState("");
  const [form, setForm] = useState({
    booking_date: new Date().toISOString().split("T")[0],
    time_slot: "10:00 AM",
    guests: 1,
    contact_phone: "",
    notes: "",
  });

  const loadServices = async (cat = category, query = search) => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ available: "true" });
      if (cat !== "all") params.set("category", cat);
      if (query.trim()) params.set("search", query.trim());
      const data = await apiRequest(`/api/services/?${params.toString()}`);
      setServices(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices(category, search);
  }, [category]);

  const handleSearch = (e) => {
    e.preventDefault();
    loadServices(category, search);
    document.getElementById("services-list")?.scrollIntoView({ behavior: "smooth" });
  };

  const openBooking = (service) => {
    if (!user) {
      navigate("/login");
      return;
    }
    setBookingMessage("");
    setForm((prev) => ({
      ...prev,
      booking_date: searchDate,
      guests: Number(searchGuests) || 1,
    }));
    setSelected(service);
  };

  const submitBooking = async (e) => {
    e.preventDefault();
    try {
      await apiRequest("/api/bookings/", {
        method: "POST",
        body: JSON.stringify({
          service: selected.id,
          ...form,
          guests: Number(form.guests),
        }),
      });
      setSelected(null);
      setBookingMessage("Reservation submitted! Shop owner can now accept it.");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <section className="hero-banner">
        <h1 className="hero-kicker">Discover</h1>
        <p className="hero-script">the best services</p>
        <button
          className="btn-gradient"
          type="button"
          onClick={() =>
            document.getElementById("services-list")?.scrollIntoView({ behavior: "smooth" })
          }
        >
          Explore Now &bull;&bull;&bull;
        </button>
      </section>

      <div className="search-shell">
        <div className="category-tabs-wrap">
          <div className="category-tabs">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                type="button"
                className={`cat-tab ${category === cat.key ? "active" : ""}`}
                onClick={() => setCategory(cat.key)}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <form className="search-strip" onSubmit={handleSearch}>
          <div className="search-strip-inner">
            <div className="strip-field">
              <label>Service / Location</label>
              <input
                type="text"
                placeholder="Search barber, hotel, hall..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="strip-field">
              <label>Booking Date</label>
              <input
                type="date"
                value={searchDate}
                onChange={(e) => setSearchDate(e.target.value)}
              />
            </div>

            <div className="strip-field">
              <label>Guests / Units</label>
              <select value={searchGuests} onChange={(e) => setSearchGuests(e.target.value)}>
                {[1, 2, 3, 4, 5, 10, 50, 100].map((n) => (
                  <option key={n} value={n}>
                    {String(n).padStart(2, "0")}
                  </option>
                ))}
              </select>
            </div>

            <button className="btn-dark" type="submit" style={{ height: "44px" }}>
              Search &bull;&bull;&bull;
            </button>
          </div>
        </form>
      </div>

      <main className="container" id="services-list">
        <div className="section-header">
          <h2>We have the best services</h2>
          <p>Live catalog from MySQL for Barber Shops, Hotels, and Function Halls.</p>
        </div>

        {bookingMessage && <div className="alert alert-success">{bookingMessage}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <p style={{ textAlign: "center" }}>Loading services...</p>
        ) : services.length === 0 ? (
          <div className="panel" style={{ textAlign: "center" }}>
            No services found for this filter.
          </div>
        ) : (
          <div className="service-grid">
            {services.map((service) => (
              <article className="service-card" key={service.id}>
                <div className="service-img-wrap">
                  <img
                    src={service.image_url || FALLBACK_IMAGES[service.category] || FALLBACK_IMAGES.hall}
                    alt={service.name}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_IMAGES[service.category] || FALLBACK_IMAGES.hall;
                    }}
                  />
                  <span className="service-ribbon">{service.category_display}</span>
                </div>

                <div className="service-body">
                  <h3>{service.name}</h3>
                  <p className="service-meta">
                    {service.location || "Available now"} · Capacity: {service.capacity}
                    {service.owner_username ? ` · Shop: ${service.owner_username}` : ""}
                  </p>
                  <p className="service-desc">{service.description}</p>

                  <div className="service-footer">
                    <div className="service-price">
                      ₹{Number(service.price).toLocaleString("en-IN")}
                      <small>/ {service.duration_or_unit}</small>
                    </div>
                    <button
                      type="button"
                      className="btn-gradient btn-sm"
                      onClick={() => openBooking(service)}
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ margin: 0 }}>Reserve: {selected.name}</h3>
              <div style={{ fontSize: "0.82rem", opacity: 0.92, marginTop: "4px" }}>
                {selected.category_display} · ₹{Number(selected.price).toLocaleString("en-IN")} ({selected.duration_or_unit})
              </div>
            </div>
            <form className="modal-body" onSubmit={submitBooking}>
              <div className="form-grid">
                <div className="field">
                  <label>Date</label>
                  <input
                    type="date"
                    value={form.booking_date}
                    onChange={(e) => setForm({ ...form, booking_date: e.target.value })}
                    required
                  />
                </div>
                <div className="field">
                  <label>Time Slot</label>
                  <select value={form.time_slot} onChange={(e) => setForm({ ...form, time_slot: e.target.value })}>
                    <option>09:00 AM</option>
                    <option>10:00 AM</option>
                    <option>12:00 PM</option>
                    <option>03:00 PM</option>
                    <option>06:00 PM</option>
                    <option>Full Day</option>
                  </select>
                </div>
              </div>
              <div className="form-grid">
                <div className="field">
                  <label>Guests / Units</label>
                  <input
                    type="number"
                    min="1"
                    max={selected.capacity || 500}
                    value={form.guests}
                    onChange={(e) => setForm({ ...form, guests: e.target.value })}
                    required
                  />
                </div>
                <div className="field">
                  <label>Contact Phone</label>
                  <input
                    type="text"
                    placeholder="+91 98765 43210"
                    value={form.contact_phone}
                    onChange={(e) => setForm({ ...form, contact_phone: e.target.value })}
                  />
                </div>
              </div>
              <div className="field">
                <label>Notes</label>
                <textarea rows="2" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              </div>
              <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
                <button className="btn-outline" type="button" onClick={() => setSelected(null)}>
                  Cancel
                </button>
                <button className="btn-gradient btn-sm" type="submit">
                  Confirm Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
