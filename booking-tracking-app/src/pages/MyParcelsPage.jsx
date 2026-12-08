import { useState } from "react";
import ParcelCard from "../components/ParcelCard.jsx";

// Sample data so ParcelCard can be demonstrated; replaced by an API call in a later task.
const SAMPLE_PARCELS = [
  { trackingId: "SP1001", destinationCity: "Mumbai", weightKg: 2, serviceType: "express", status: "booked", charge: 135 },
  { trackingId: "SP1002", destinationCity: "Pune", weightKg: 1.5, serviceType: "standard", status: "in-transit", charge: 80 },
  { trackingId: "SP1003", destinationCity: "Delhi", weightKg: 3, serviceType: "standard", status: "out-for-delivery", charge: 110 },
  { trackingId: "SP1004", destinationCity: "Surat", weightKg: 1, serviceType: "express", status: "delivered", charge: 105 },
  { trackingId: "SP1005", destinationCity: "Jaipur", weightKg: 4, serviceType: "standard", status: "cancelled", charge: 130 },
];

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState(SAMPLE_PARCELS);

  // The page owns the logic; ParcelCard only calls this callback.
  const handleCancel = (trackingId) => {
    setParcels((prev) =>
      prev.map((p) => (p.trackingId === trackingId ? { ...p, status: "cancelled" } : p))
    );
  };

  return (
    <section>
      <h2>My parcels</h2>
      <div className="parcel-grid">
        {parcels.map((p) => (
          <ParcelCard key={p.trackingId} {...p} onCancel={handleCancel} />
        ))}
      </div>
    </section>
  );
}
