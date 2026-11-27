import express from "express";
import authRouter from "./router/auth-router.js";
import handleError from "./middleware/error-middleware.js";
import cors from "cors";
import env from "./config/env.js";

const app = express();

app.use(cors({
    origin: env.clientOrigin,
    credentials: true
}));

app.use(express.json());

app.use('/auth', authRouter);

app.use(handleError);

export default app ;