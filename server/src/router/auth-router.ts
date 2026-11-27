import { Router } from "express";
import * as authController from "../controller/auth-controller.js";
import validateSchema from "../middleware/validate-middleware.js";
import { signupSchema, loginSchema } from "../schemas/auth-schemas.js";

const router = Router();

router.use("/signup", validateSchema(signupSchema), authController.signup);

router.use("/login", validateSchema(loginSchema), authController.login);

export default router;