const jwt = require("jsonwebtoken");
const { config } = require("../config");
const { UnauthorizedError } = require("../utils/error");
const logger = require("../config/logger");

function requireAuth(req, _res, next) {
  try {
    const accessToken = req.cookies?.accessToken;

    if (!accessToken) {
      throw new UnauthorizedError("Access denied");
    }

    // Verify access token
    let payload;
    try {
      payload = jwt.verify(accessToken, config.JWT_ACCESS_SECRET);
    } catch (err) {
      throw new UnauthorizedError("Invalid or expired access token");
    }
    req.user = { id: payload.id };

    // Add user ID to headers for proxied requests
    req.headers["x-user-id"] = payload.id.toString();

    logger.debug(`User ${payload.id} authenticated successfully`);

    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return next(
        new UnauthorizedError("Access token expired", "TOKEN_EXPIRED"),
      );
    }
    if (err.name === "JsonWebTokenError") {
      return next(
        new UnauthorizedError("Invalid access token", "TOKEN_INVALID"),
      );
    }
    return next(err);
  }
}

module.exports = { requireAuth };
