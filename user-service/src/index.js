const express = require("express");
const helmet = require("helmet")
const cookieParser = require("cookie-parser")
const config = require("./config");
const { reqLogger } = require("./middlewares/req.middleware");
const logger = require("./config/logger");
const errorMiddleware = require("./middlewares/error.middleware");
const { corsMiddleware } = require("./middlewares/cors.middleware");
const authRouter = require("./routes/auth.routes");
const userRouter = require("./routes/user.routes");



const app = express();
app.use(helmet())
app.use(corsMiddleware)
app.use(cookieParser())
app.use(express.json());
app.use(reqLogger)


app.get('/health', (req, res)=>{
    return res.status(200).json({message: "ok"})
})

app.use('/auth', authRouter)
app.use('/user', userRouter)

app.use(errorMiddleware)

const server = app.listen(config.PORT, () => {
    logger.info(
        `${config.SERVICE_NAME} is running on port: ${config.PORT}`
    );
});

server.on('error', (error) => {
    logger.error(`Error starting ${config.SERVICE_NAME}`, {
        error: error.message
    });
    process.exit(1);
});