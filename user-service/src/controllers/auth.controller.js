const config = require("../config");
const { BadRequestError, UnauthorizedError } = require("../utils/error");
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
      httpOnly: true,
      secure: config.NODE_ENV === "production",
      sameSite: "strict",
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

  res.clearCookie("otp_session", {
    httpOnly: true,
    secure: config.NODE_ENV === "production",
    sameSite: true,
  });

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

  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: config.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: config.ACCESS_TOKEN_EXP_SEC * 1000,
  });

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: config.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: config.REFRESH_TOKEN_EXP_SEC * 1000,
  });

  res.status(200).json({
    success: true,
    message: "User logged in successfully",
    user: loggedInUser,
  });
};

exports.rotateRefreshToken = async (req, res) => {
  const refreshToken = req.cookies.refreshToken;

  if (!refreshToken) throw new UnauthorizedError("Refresh token missing", "LOGIN AGAIN");
  const deviceId = getDeviceFingerPrint(req);

  const { newAccessToken, newRefreshToken } =
    await authService.rotateRefreshToken(refreshToken, deviceId);

  res.cookie("accessToken", newAccessToken, {
    httpOnly: true,
    secure: config.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: config.ACCESS_TOKEN_EXP_SEC * 1000,
  });

  res.cookie("refreshToken", newRefreshToken, {
    httpOnly: true,
    secure: config.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: config.REFRESH_TOKEN_EXP_SEC * 1000,
  });

  res.status(200).json({
    success: true,
    message: "Tokens refreshed successfully",
  });
};


exports.verifyGoogleIdToken = async(req, res)=>{
  const { idToken } = req.body;

  if(!idToken){
    throw new UnauthorizedError("Invalid Google Id Token", "INVALID_TOKEN")
  }

  const deviceId = getDeviceFingerPrint(req);

  const {accessToken, refreshToken, loggedInUser} = await authService.verifyGoogleIdToken(idToken, deviceId);

  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: config.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: config.ACCESS_TOKEN_EXP_SEC * 1000,
  });

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: config.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: config.REFRESH_TOKEN_EXP_SEC * 1000,
  });

  res.status(200).json({
    success: true,
    message: "User logged in successfully",
    user: loggedInUser,
  });
}