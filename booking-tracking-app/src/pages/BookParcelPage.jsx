import { useState } from "react";
import { calcCharge } from "../utils/calcCharge.js";

// Placeholder hubs: replaced by GET /api/v1/hubs in a later task.
const HUBS = [
  { _id: "h1", name: "Vadodara Central" },
  { _id: "h2", name: "Ahmedabad Hub" },
  { _id: "h3", name: "Surat Hub" },
];

export default function BookParcelPage() {
  const [originHubId, setOriginHubId] = useState("");
  const [destinationCity, setDestinationCity] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [serviceType, setServiceType] = useState("standard");

  // Derived during render, not stored in state
  const estimate = calcCharge(weightKg, serviceType);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Later task: POST /api/v1/parcels with these values
    console.log({ originHubId, destinationCity, weightKg: Number(weightKg), serviceType, estimate });
  };

  return (
    <section className="card form-card">
      <h2>Book a parcel</h2>
      <form onSubmit={handleSubmit} className="form">
        <label>
          Origin hub
          <select value={originHubId} onChange={(e) => setOriginHubId(e.target.value)} required>
            <option value="">Select a hub</option>
            {HUBS.map((h) => (
              <option key={h._id} value={h._id}>
                {h.name}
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

        <button type="submit" className="btn">
          Book parcel
        </button>
      </form>
    </section>
  );
}
