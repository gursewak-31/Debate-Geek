import { Router } from "express";
import * as appController from "../controller/app-controller.js";
import authMiddleware from "../middleware/auth-middleware.js";

const router = Router();

router.use("/conversation", authMiddleware, appController.getConversation);

export default router;
