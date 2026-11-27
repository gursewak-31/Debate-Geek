import { Router } from "express";
import * as authController from "../controller/auth-controller.js";

const router = Router();

router.use("/signup", authController.signup);

router.use("/login", authController.login);

export default router;