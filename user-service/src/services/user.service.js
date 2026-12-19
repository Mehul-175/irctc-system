const config = require("../config");
const logger = require("../config/logger");
const prisma = require("../config/prisma");
const { redis } = require("../config/redis");
const { NotFoundError } = require("../utils/error");

const getUserProfile = async userId => {
  const key = `user:${userId}`;

  const cached = await redis.get(key);
  if (cached) {
    logger.info("Fetched user from redis");
    return JSON.parse(cached);
  }

  logger.info("Fetching user from database ...");
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new NotFoundError("User not found");
  }

  const { password: _password, ...safeUser } = user;

  await redis.set(key, JSON.stringify(safeUser), "EX", config.REDIS_USER_TTL);
  return safeUser;
};

const updateUserProfile = async (userId, validation) => {
  const updatedUser = await prisma.user.update({
    where: {
      id: userId,
    },
    data: validation.data,
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
    },
  });

  await redis.del(`user:${userId}`)

  return updatedUser;
};

const deleteUserProfile = async (userId, deviceId) => {
    await prisma.user.delete({
        where: {
            id: userId
        }
    })
    await redis.del(`user:${userId}`)
    await redis.del(`refresh:${userId}:${deviceId}`)
};


module.exports = { getUserProfile, updateUserProfile, deleteUserProfile };
