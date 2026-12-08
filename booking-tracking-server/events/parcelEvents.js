const EventEmitter = require("events");

class ParcelEvents extends EventEmitter {}

// A single shared instance: emitters and listeners both require this same object.
module.exports = new ParcelEvents();
