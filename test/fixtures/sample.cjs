const path = require("node:path");

module.exports = {
	join: (...parts) => path.join(...parts)
};