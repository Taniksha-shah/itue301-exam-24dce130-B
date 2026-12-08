import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ParcelCard from "../components/ParcelCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { apiFetch } from "../utils/api.js";

const STATUS_OPTIONS = ["all", "booked", "in-transit", "out-for-delivery", "delivered", "cancelled"];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]); // full array from the API
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelError, setCancelError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    let ignore = false;

    async function loadParcels() {
      try {
        const data = await apiFetch("/parcels/my", { token });
        if (!ignore) setParcels(Array.isArray(data) ? data : data.parcels || data.data || []);
      } catch (err) {
        if (err.status === 401) {
          logout();
          navigate("/");
          return;
        }
        if (!ignore) setError("Unable to load your parcels. Please try again.");
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadParcels();
    return () => {
      ignore = true;
    };
  }, [token]);

  // ParcelCard calls onCancel(trackingId); the API needs the parcel's id.
  const handleCancel = async (trackingId) => {
    const parcel = parcels.find((p) => p.trackingId === trackingId);
    if (!parcel) return;
    setCancelError("");
    try {
      const data = await apiFetch(`/parcels/${parcel._id}/cancel`, { method: "PATCH", token });
      const updated = data.parcel || data.data || data;
      // Update only this parcel in state, no re-fetch
      setParcels((prev) => prev.map((p) => (p._id === parcel._id ? { ...p, ...updated } : p)));
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/");
        return;
      }
      setCancelError("Unable to cancel the parcel. Please try again.");
    }
  };

  // Derived at render time; the full array stays in state
  const visibleParcels =
    statusFilter === "all" ? parcels : parcels.filter((p) => p.status === statusFilter);

  if (loading) return <p>Loading your parcels…</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <section>
      <div className="page-head">
        <h2>My parcels</h2>
        <label className="filter">
          Status
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s === "all" ? "All" : s}
              </option>
            ))}
          </select>
        </label>
      </div>

      {cancelError && <p className="error">{cancelError}</p>}

      {visibleParcels.length === 0 ? (
        <p>No parcels found.</p>
      ) : (
        <div className="parcel-grid">
          {visibleParcels.map((p) => (
            <ParcelCard
              key={p._id || p.trackingId}
              trackingId={p.trackingId}
              destinationCity={p.destinationCity}
              weightKg={p.weightKg}
              serviceType={p.serviceType}
              status={p.status}
              charge={p.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}
