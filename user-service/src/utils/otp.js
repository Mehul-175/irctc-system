const {
  OTP_RATE_MAX_PER_HOUR,
  OTP_HMAC_SECRET,
  OTP_TTL,
  OTP_MAX_VERIFY_ATTEMPTS,
} = require("../config");
const { TooManyRequestsError } = require("./error");
const otpGenerator = require("otp-generator");
const crypto = require("crypto");
const { redis } = require("../config/redis");

const hmacFor = (email, otp) => {
  return crypto
    .createHmac("sha256", OTP_HMAC_SECRET)
    .update(email + ":" + otp)
    .digest("hex");
};

const generateAndStoreOtp = async meta => {
  const rateKey = `otp:rate:${meta.email}`;
  const sentCount = parseInt((await redis.get(rateKey)) || "0", 10);
  const maxCount = parseInt(OTP_RATE_MAX_PER_HOUR || "5", 10);
  if (sentCount >= maxCount) {
    throw new TooManyRequestsError(
      "Too many OTP requests. Try again later.",
      "OTP RATE LIMIT",
    );
  }

  const otp = otpGenerator.generate(6, {
    lowerCaseAlphabets: false,
    upperCaseAlphabets: false,
    specialChars: false,
  });

  const otpSessionId = crypto.randomUUID();

  const otpKey = `otp:session:${otpSessionId}`;

  const hashedOtp = hmacFor(meta.email, otp);

  await redis.set(
    otpKey,
    JSON.stringify({
      hashedOtp,
      meta,
    }),
    "EX",
    parseInt(OTP_TTL || "300", 10),
  );

  const count = await redis.incr(rateKey);
  if (count === 1) await redis.expire(rateKey, 3600);

  return { otp, otpSessionId };
};

const verifyOtp = async (otp, otpSessionId) => {
  const rawData = await redis.get(`otp:session:${otpSessionId}`);

  if (!rawData) return null;

  const { hashedOtp: storedOtp, meta } = JSON.parse(rawData);

  const attemptsKey = `otp:attempts:${meta.email}`;
  const attemptsCount = parseInt((await redis.get(attemptsKey)) || "0", 10);

  const maxAttempt = parseInt(OTP_MAX_VERIFY_ATTEMPTS || '5', 10)
  if (attemptsCount >= maxAttempt) {
    throw new TooManyRequestsError(
      "Too many OTP attempts. Try again later",
      "OTP RATE LIMIT",
    );
  }

  const receivedOtp = hmacFor(meta.email, otp);

  if(crypto.timingSafeEqual(Buffer.from(receivedOtp), Buffer.from(storedOtp))){
    await redis.del(attemptsKey);
    await redis.del(`otp:rate:${meta.email}`)
    await redis.del(`otp:session:${otpSessionId}`)
    return meta
  }
  else{
    const count = await redis.incr(attemptsKey);
    if(count === 1) await redis.expire(attemptsKey, parseInt(OTP_TTL || "300", 10))
    return null
  }

};

module.exports = { generateAndStoreOtp, verifyOtp };
