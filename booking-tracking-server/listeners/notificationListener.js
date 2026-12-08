const parcelEvents = require("../events/parcelEvents");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Handles "parcel-booked" in the background. The API has already sent its 201 response by now.
parcelEvents.on("parcel-booked", async ({ trackingId, destinationCity, customerEmail }) => {
  try {
    console.log(`[NOTIFY] start ${new Date().toISOString()} - SMS for ${trackingId} to ${destinationCity} (${customerEmail})`);
    await sleep(2000); // simulated slow SMS gateway
    console.log(`[NOTIFY] done  ${new Date().toISOString()} - SMS sent for ${trackingId}`);
  } catch (err) {
    // Errors here are logged, never allowed to crash the server
    console.error(`[NOTIFY] failed for ${trackingId}: ${err.message}`);
  }
});

// An unhandled "error" event on an EventEmitter would throw; log it instead.
parcelEvents.on("error", (err) => console.error("[EVENTS] error:", err.message));
