const crypto = require("crypto");

// e.g. SP-9F3A21C7
module.exports = () => `SP-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
