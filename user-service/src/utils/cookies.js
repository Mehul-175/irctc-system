const config = require("../config"); // match the import style your auth controller already uses

const isProd = config.NODE_ENV === "production";

// One definition of the cookie attributes. clearCookie only works if these
// match what was used in res.cookie (same path, domain, sameSite, secure).
const baseOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: "strict",
  path: "/",
};

const accessCookieOptions = { ...baseOptions, maxAge: config.ACCESS_TOKEN_EXP_SEC * 1000 };
const refreshCookieOptions = { ...baseOptions, maxAge: config.REFRESH_TOKEN_EXP_SEC * 1000 };

const setAuthCookies = (res, accessToken, refreshToken) => {
  res.cookie("accessToken", accessToken, accessCookieOptions);
  res.cookie("refreshToken", refreshToken, refreshCookieOptions);
};

// Express 5 ignores maxAge/expires in clearCookie, so baseOptions is enough here.
const clearAuthCookies = (res) => {
  res.clearCookie("accessToken", baseOptions);
  res.clearCookie("refreshToken", baseOptions);
};

module.exports = { baseOptions, setAuthCookies, clearAuthCookies };