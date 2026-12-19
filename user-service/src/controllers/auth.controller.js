const config = require("../config");
const { BadRequestError, UnauthorizedError } = require("../utils/error");
const {
  baseOptions,
  setAuthCookies,
  clearAuthCookies,
} = require("../utils/cookies");
const authService = require("../services/auth.service");
const getDeviceFingerPrint = require("../utils/fingerPrint");

exports.sendOtp = async (req, res) => {
  const { firstName, lastName, email, password, confirmPassword } = req.body;

  if (!firstName || !lastName || !email || !password || !confirmPassword) {
    throw new BadRequestError("All fields are required");
  }

  if (password !== confirmPassword) {
    throw new BadRequestError("Password mismatch");
  }

  const { otpSessionId } = await authService.sendOtp(
    firstName,
    lastName,
    email,
    password,
  );

  res
    .cookie("otp_session", otpSessionId, {
      ...baseOptions,
      maxAge: config.OTP_TTL * 1000,
    })
    .status(200)
    .json({
      success: true,
      message: "Otp sent successfully",
    });
};

exports.verifyOtp = async (req, res) => {
  const { otp } = req.body;
  const otpSessionId = req.cookies.otp_session;

  if (!otp || !otpSessionId) {
    throw new BadRequestError("Invalid Otp or Otp Expired");
  }

  const user = await authService.verifyOtp(otp, otpSessionId);

  res.clearCookie("otp_session", baseOptions);

  res.status(201).json({
    success: true,
    message: "OTP verified successfully",
    user,
  });
};

exports.login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new BadRequestError("All fields are required");
  }

  const deviceId = getDeviceFingerPrint(req);

  const { accessToken, refreshToken, loggedInUser } = await authService.login(
    email,
    password,
    deviceId,
  );

  setAuthCookies(res, accessToken, refreshToken);

  res.status(200).json({
    success: true,
    message: "User logged in successfully",
    user: loggedInUser,
  });
};

exports.rotateRefreshToken = async (req, res) => {
  const refreshToken = req.cookies.refreshToken;

  if (!refreshToken)
    throw new UnauthorizedError("Refresh token missing", "LOGIN AGAIN");
  const deviceId = getDeviceFingerPrint(req);

  const { newAccessToken, newRefreshToken } =
    await authService.rotateRefreshToken(refreshToken, deviceId);

  setAuthCookies(res, newAccessToken, newRefreshToken);

  res.status(200).json({
    success: true,
    message: "Tokens refreshed successfully",
  });
};

exports.verifyGoogleIdToken = async (req, res) => {
  const { idToken } = req.body;

  if (!idToken) {
    throw new UnauthorizedError("Invalid Google Id Token", "INVALID_TOKEN");
  }

  const deviceId = getDeviceFingerPrint(req);

  const { accessToken, refreshToken, loggedInUser } =
    await authService.verifyGoogleIdToken(idToken, deviceId);

  setAuthCookies(res, accessToken, refreshToken);

  res.status(200).json({
    success: true,
    message: "User logged in successfully",
    user: loggedInUser,
  });
};

exports.logout = async (req, res) => {
  const userId = req.user.id;
  const deviceId = getDeviceFingerPrint(req);

  await authService.logout(userId, deviceId);

  clearAuthCookies(res);
  res.status(200).json({
    success: true,
    message: "User logged out",
  });
};
