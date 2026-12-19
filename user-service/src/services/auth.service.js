const {
  ConflictError,
  BadRequestError,
  UnauthorizedError,
  ForbiddenError,
} = require("../utils/error");
const bcrypt = require("bcrypt");
const prisma = require("../config/prisma");
const { generateAndStoreOtp, verifyOtp: checkOtp } = require("../utils/otp");
const { Prisma } = require("@prisma/client");
const {
  generateAccessToken,
  generateRefreshToken,
  compareJti,
} = require("../utils/auth");
const jwt = require("jsonwebtoken");
const { redis } = require("../config/redis");
const config = require("../config");
const logger = require("../config/logger");
const { OAuth2Client } = require("google-auth-library");
const notificationProducer = require("../kafka/producer/notification.producer");

const client = new OAuth2Client(config.GOOGLE_CLIENT_ID);

const sendOtp = async (firstName, lastName, email, password) => {
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    throw new ConflictError("User already exists");
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const meta = { firstName, lastName, email, hashedPassword };

  const { otp, otpSessionId } = await generateAndStoreOtp(meta);

  await notificationProducer.sendOtpEmail(email, otp, config.OTP_TTL / 60);
  logger.info(`OTP email queued for : ${email}`);

  return { otpSessionId };
};

const verifyOtp = async (otp, otpSessionId) => {
  const meta = await checkOtp(otp, otpSessionId);

  if (meta === null) {
    throw new BadRequestError("Invalid OTP or OTP expired", "OTP_INVALID");
  }

  const { firstName, lastName, email, hashedPassword } = meta;

  try {
    const user = await prisma.user.create({
      data: {
        firstName,
        lastName,
        email,
        password: hashedPassword,
        emailVerified: true,
      },
      select: { id: true, firstName: true, lastName: true, email: true },
    });

    try {
      await notificationProducer.sendWelcomeEmail(meta.email, meta.firstName);
    } catch (emailErr) {
      logger.error("Welcome email failed:", emailErr);
    }
    return user;
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      throw new ConflictError("User already exists");
    }
    throw err;
  }
};

const login = async (email, password, deviceId) => {
  const user = await prisma.user.findUnique({
    where: { email },
  });
  if (!user) {
    throw new UnauthorizedError("Incorrect credentials");
  }

  const isPasswordCorrect = await bcrypt.compare(password, user.password);
  if (!isPasswordCorrect) {
    throw new UnauthorizedError("Incorrect credentials");
  }
  const accessToken = generateAccessToken(user.id);
  const refreshToken = generateRefreshToken(user.id);
  const { jti } = jwt.decode(refreshToken);

  await redis.set(
    `refresh:${user.id}:${deviceId}`,
    jti,
    "EX",
    config.REFRESH_TOKEN_EXP_SEC,
  );

  const { password: _password, ...safeUser } = user;

  await redis.set(
    `user:${user.id}`,
    JSON.stringify(safeUser),
    "EX",
    config.REDIS_USER_TTL,
  );

  return { accessToken, refreshToken, loggedInUser: safeUser };
};

const rotateRefreshToken = async (refreshToken, deviceId) => {
  let payload;
  try {
    payload = jwt.verify(refreshToken, config.JWT_REFRESH_SECRET);
  } catch {
    throw new UnauthorizedError("Invalid or Expired Token");
  }

  const { id: userId, jti: existingJti } = payload;

  const storedJti = await redis.get(`refresh:${userId}:${deviceId}`);

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true },
  });
  if (!user) {
    await redis.del(`refresh:${userId}:${deviceId}`);
    throw new UnauthorizedError("Invalid or Expired Token");
  }

  if (!storedJti) {
    throw new ForbiddenError("Session Expired", "LOGIN AGAIN");
  }

  const isJtiCorrect = compareJti(existingJti, storedJti);

  if (!isJtiCorrect) {
    throw new UnauthorizedError("Invalid or Expired Token");
  }

  const newAccessToken = generateAccessToken(userId);
  const newRefreshToken = generateRefreshToken(userId);
  const { jti } = jwt.decode(newRefreshToken);

  await redis.set(
    `refresh:${userId}:${deviceId}`,
    jti,
    "EX",
    config.REFRESH_TOKEN_EXP_SEC,
  );

  return { newAccessToken, newRefreshToken };
};

const verifyGoogleIdToken = async (idToken, deviceId) => {
  const ticket = await client.verifyIdToken({
    idToken,
    audience: config.GOOGLE_CLIENT_ID,
  });

  const payload = ticket.getPayload();

  if (!payload.email || !payload.sub) {
    throw new UnauthorizedError("Invalid Google Token Payload");
  }

  const googleUser = {
    provider: payload.iss,
    providerId: payload.sub,
    email: payload.email,
    emailVerified: payload.email_verified || false,
    firstName: payload.given_name ?? "",
    lastName: payload.family_name,
  };

  console.log("Prisma authProvider:", typeof prisma.authProvider);
  console.log("Prisma user:", typeof prisma.user);

  const user = await prisma.$transaction(async tx => {
    let googleAuth = await tx.authProvider.findUnique({
      where: {
        provider_providerId: {
          provider: googleUser.provider,
          providerId: googleUser.providerId,
        },
      },
      include: { user: true },
    });
    if (googleAuth) {
      return googleAuth.user;
    }

    let existing = await tx.user.findUnique({
      where: {
        email: googleUser.email,
      },
    });
    if (existing) {
      await tx.authProvider.create({
        data: {
          provider: googleUser.provider,
          providerId: googleUser.providerId,
          userId: existing.id,
        },
      });
      return existing;
    }

    return await tx.user.create({
      data: {
        email: googleUser.email,
        firstName: googleUser.firstName,
        lastName: googleUser.lastName,
        emailVerified: googleUser.emailVerified,
        AuthProviders: {
          create: {
            provider: googleUser.provider,
            providerId: googleUser.providerId,
          },
        },
      },
    });
  });

  const accessToken = generateAccessToken(user.id);
  const refreshToken = generateRefreshToken(user.id);
  const { jti } = jwt.decode(refreshToken);

  await redis.set(
    `refresh:${user.id}:${deviceId}`,
    jti,
    "EX",
    config.REFRESH_TOKEN_EXP_SEC,
  );

  const { password: _password, ...safeUser } = user;

  await redis.set(
    `user:${user.id}`,
    JSON.stringify(safeUser),
    "EX",
    config.REDIS_USER_TTL,
  );

  return { accessToken, refreshToken, loggedInUser: safeUser };
};

const logout = async (userId, deviceId) => {
  await redis.del(`refresh:${userId}:${deviceId}`);
};

module.exports = {
  sendOtp,
  verifyOtp,
  login,
  rotateRefreshToken,
  verifyGoogleIdToken,
  logout,
};
