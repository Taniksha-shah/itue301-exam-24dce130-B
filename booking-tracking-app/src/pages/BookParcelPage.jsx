import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { apiFetch } from "../utils/api.js";
import { calcCharge } from "../utils/calcCharge.js";

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState("");
  const [destinationCity, setDestinationCity] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [serviceType, setServiceType] = useState("standard");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [bookedTrackingId, setBookedTrackingId] = useState("");

  // Derived during render, not stored in state
  const estimate = calcCharge(weightKg, serviceType);

  // Load hubs for the dropdown (adjust the path if your backend differs)
  useEffect(() => {
    let ignore = false;
    apiFetch("/hubs", { token })
      .then((data) => {
        const list = Array.isArray(data) ? data : data.hubs || data.data || [];
        if (!ignore) setHubs(list.filter((h) => h.isOperational !== false));
      })
      .catch((err) => {
        if (err.status === 401) {
          logout();
          navigate("/");
        } else if (!ignore) {
          setError("Unable to load hubs. Please try again.");
        }
      });
    return () => {
      ignore = true;
    };
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setBookedTrackingId("");
    try {
      const data = await apiFetch("/parcels", {
        method: "POST",
        token,
        body: { originHubId, destinationCity, weightKg: Number(weightKg), serviceType },
      });
      const parcel = data.parcel || data.data || data;
      setBookedTrackingId(parcel.trackingId);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/");
        return;
      }
      setError(err.message || "Unable to book the parcel. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="card form-card">
      <h2>Book a parcel</h2>
      <form onSubmit={handleSubmit} className="form">
        <label>
          Origin hub
          <select value={originHubId} onChange={(e) => setOriginHubId(e.target.value)} required>
            <option value="">Select a hub</option>
            {hubs.map((h) => (
              <option key={h._id} value={h._id}>
                {h.name} ({h.city})
              </option>
            ))}
          </select>
        </label>

        <label>
          Destination city
          <input
            type="text"
            value={destinationCity}
            onChange={(e) => setDestinationCity(e.target.value)}
            required
          />
        </label>

        <label>
          Weight (kg)
          <input
            type="number"
            min="0.1"
            step="0.1"
            value={weightKg}
            onChange={(e) => setWeightKg(e.target.value)}
            required
          />
        </label>

        <label>
          Service type
          <select value={serviceType} onChange={(e) => setServiceType(e.target.value)}>
            <option value="standard">Standard</option>
            <option value="express">Express</option>
          </select>
        </label>

        <p className="estimate">Estimated charge: ₹{estimate}</p>

        {error && <p className="error">{error}</p>}
        {bookedTrackingId && (
          <p className="success">Parcel booked. Your tracking ID is {bookedTrackingId}.</p>
        )}

        <button type="submit" className="btn" disabled={submitting}>
          {submitting ? "Booking…" : "Book parcel"}
        </button>
      </form>
    </section>
  );
}
