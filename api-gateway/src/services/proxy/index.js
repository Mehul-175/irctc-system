const { createProxy } = require('./createProxy');
const { CircuitBreaker, circuitBreakers, getCircuitBreakerStatus } = require('./circuitBreaker');

module.exports = {
     createProxy,
     CircuitBreaker,
     circuitBreakers,
     getCircuitBreakerStatus,
};