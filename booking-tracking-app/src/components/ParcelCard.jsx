// Presentational only: receives data + onCancel, never calls the API itself.
const STATUS_COLORS = {
  booked: "#2563eb",
  "in-transit": "#ea580c",
  "out-for-delivery": "#7c3aed",
  delivered: "#16a34a",
  cancelled: "#6b7280",
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  return (
    <article className="parcel-card">
      <header className="parcel-head">
        <h3>{trackingId}</h3>
        <div className="parcel-tags">
          {serviceType === "express" && <span className="tag-express">EXPRESS</span>}
          <span
            className="pill"
            style={{ backgroundColor: STATUS_COLORS[status] || STATUS_COLORS.cancelled }}
          >
            {status}
          </span>
        </div>
      </header>

      <dl className="parcel-details">
        <dt>Destination</dt>
        <dd>{destinationCity}</dd>
        <dt>Weight</dt>
        <dd>{weightKg} kg</dd>
        <dt>Service</dt>
        <dd>{serviceType}</dd>
        <dt>Charge</dt>
        <dd>₹{charge}</dd>
      </dl>

      {status === "booked" && (
        <button className="btn btn-danger" onClick={() => onCancel(trackingId)}>
          Cancel
        </button>
      )}
    </article>
  );
}
