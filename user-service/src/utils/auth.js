const jwt = require('jsonwebtoken')
const config = require('../config')
const crypto = require('crypto')


function generateAccessToken(userId){
    const payload = {
        id: userId
    }
    const accessToken = jwt.sign(payload, config.JWT_ACCESS_SECRET, {
        expiresIn: config.ACCESS_TOKEN_EXP
    })
    return accessToken;
}

function generateRefreshToken(userId){
    const payload = {
        id: userId,
        jti: crypto.randomUUID()
    }
    const refreshToken = jwt.sign(payload, config.JWT_REFRESH_SECRET, {
        expiresIn: config.REFRESH_TOKEN_EXP
    })
    return refreshToken;
}

function compareJti(tokenJti, storedJti) {
  if (typeof tokenJti !== 'string' || typeof storedJti !== 'string') {
    return false;
  }

  const bufA = Buffer.from(tokenJti, 'utf8');
  const bufB = Buffer.from(storedJti, 'utf8');

  // timingSafeEqual throws an error if lengths differ
  if (bufA.length !== bufB.length) {
    return false;
  }

  return crypto.timingSafeEqual(bufA, bufB);
}


function verifyAccessToken(token){
    return jwt.verify(token, config.JWT_ACCESS_SECRET);
}


module.exports = { generateAccessToken, generateRefreshToken, compareJti, verifyAccessToken }