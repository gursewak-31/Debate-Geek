import express from "express";
import authRouter from "./router/auth-router.js";
import appRouter from "./router/app-router.js";
import handleError from "./middleware/error-middleware.js";
import cors from "cors";
import env from "./config/env.js";
import cookieParser from "cookie-parser";

const app = express();

app.use(cors({
    origin: env.clientOrigin,
    credentials: true
}));

app.use(cookieParser());

app.use(express.json());

app.use('/auth', authRouter);

app.use('/app', appRouter);

app.use(handleError);

export default app ;