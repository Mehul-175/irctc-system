const { Router } = require("express");
const { sendOtp, verifyOtp, login, rotateRefreshToken, verifyGoogleIdToken } = require("../controllers/auth.controller");

const router = Router();

router.post('/send-otp', sendOtp)
router.post('/verify-otp', verifyOtp)
router.post('/login', login)
router.post('/rotate-refresh', rotateRefreshToken)
router.post('/google-auth', verifyGoogleIdToken)

module.exports = router