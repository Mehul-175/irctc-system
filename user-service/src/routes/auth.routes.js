const { Router } = require("express");
const { sendOtp, verifyOtp, login, rotateRefreshToken, verifyGoogleIdToken, logout } = require("../controllers/auth.controller");
const { getUserContext } = require('../middlewares/getUserContext.middleware');

const router = Router();

router.post('/send-otp', sendOtp)
router.post('/verify-otp', verifyOtp)
router.post('/login', login)
router.post('/rotate-refresh', rotateRefreshToken)
router.post('/google-auth', verifyGoogleIdToken)
router.post('/logout', getUserContext, logout)

module.exports = router