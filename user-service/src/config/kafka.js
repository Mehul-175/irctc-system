const { Kafka, logLevel } = require("kafkajs")
const config = require(".")
const logger = require("./logger")


const kafka = new Kafka({
    clientId: config.KAFKA_CLIENT_ID,
    brokers: [config.KAFKA_BROKER || 'localhost:9093'],
    logLevel: logLevel.ERROR,
    retry: {
        initialRetryTime: 300,
        retries: 8,
        maxRetryTime: 8000
    }
})


const producer = kafka.producer({
    allowAutoTopicCreation: true,
    transactionTimeout: 30000,
    idempotent: true,
    maxInFlightRequests: 5,
    retry:{
        retries: 5
    }
})


let isConnected = false;

const connectProducer = async ()=>{
    if(!isConnected){
        await producer.connect();
        isConnected=true;
        logger.info("Producer connected Successfully")
    }
}

const disconnectProducer = async ()=>{
    if(isConnected){
        await producer.disconnect();
        isConnected=false;
        logger.info("Producer Disconnected")
    }
}

//Graceful shutdown
process.on("SIGTERM", disconnectProducer)
process.on("SIGINT", disconnectProducer)


module.exports = {kafka, producer, connectProducer, disconnectProducer};