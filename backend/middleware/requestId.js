// middleware/requestId.js
const { randomUUID } = require("crypto");

module.exports = function requestId(headerName = "x-request-id") {
  return (req, res, next) => {
    const rid = req.headers[headerName] || randomUUID();
    req.id = rid;
    res.setHeader("X-Request-Id", rid);
    next();
  };
};
