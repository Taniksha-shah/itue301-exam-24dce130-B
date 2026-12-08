const NodeCache = require("node-cache");

// One shared in-memory cache for this server process. Default TTL: 60 seconds.
module.exports = new NodeCache({ stdTTL: 60 });
