require('dotenv').config();

const config = {
  APP_NAME: process.env.APP_NAME || "RailBook",
  SERVICE_NAME: require('../../package.json').name,
  PORT: Number(process.env.PORT) || 4004,
  NODE_ENV: process.env.NODE_ENV || "development",
  LOG_LEVEL: process.env.LOG_LEVEL || "info",
  KAFKA_BROKER: process.env.KAFKA_BROKER,
  KAFKA_CLIENT_ID: process.env.KAFKA_CLIENT_ID,
  ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS,

  APP_URL: process.env.APP_URL || "http://localhost:3000",
  EMAIL_USER: process.env.EMAIL_USER,
  EMAIL_PASS: process.env.EMAIL_PASS,
}

if (!config.EMAIL_USER || !config.EMAIL_PASS) {
  throw new Error('EMAIL_USER or EMAIL_PASS missing');
}

module.exports = config;