const logger = require('../../config/logger');
const { circuitBreakers } = require('./circuitBreaker');
const { forwardRequest } = require('./forwardRequest');

/**
 * Proxy middleware factory
 */
function createProxy(serviceName, serviceUrl) {
     const circuitBreaker = circuitBreakers[serviceName];

     if (!circuitBreaker) {
          throw new Error(`No circuit breaker found for service: ${serviceName}`);
     }

     return async (req, res, next) => {
          try {
               // Extract path (remove /api prefix only)
               // Gateway: /api/users/auth/login -> Service: /auth/login
               // Gateway: /api/users/user/profile -> Service: /user/profile
               logger.info(req.path);
               const pathParts = req.path.split('/').filter(Boolean);
               logger.info(pathParts);
               // Remove 'users' (first part), keep the rest
               // ['users', 'auth', 'login'] -> ['auth', 'login'] -> '/auth/login'
               const servicePath = '/' + pathParts.slice(1).join('/');
               logger.info(servicePath);

               const result = await forwardRequest(
                    serviceUrl,
                    servicePath + (req.url.includes('?') ? req.url.substring(req.url.indexOf('?')) : ''),
                    req.method,
                    req.body,
                    req.headers,
                    circuitBreaker
               );

               // Forward response headers (except some)
               const excludeHeaders = ['connection', 'keep-alive', 'transfer-encoding', 'host'];
               Object.keys(result.headers).forEach((key) => {
                    if (!excludeHeaders.includes(key.toLowerCase())) {
                         res.setHeader(key, result.headers[key]);
                    }
               });

               // Send response
               res.status(result.status).json(result.data);
          } catch (err) {
               next(err);
          }
     };
}

module.exports = { createProxy };