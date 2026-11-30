
import { Router } from "express";
import { authController } from "./auth.controller.js";
import {
  signupValidation,
  loginValidation,
} from "./auth.validation.js";
import validateRequest from "../../middlewares/validateRequest.js";

const router = Router();

router.post(
  "/signup",
  validateRequest(signupValidation),
  authController.signup
);

router.post(
  "/login",
  validateRequest(loginValidation),
  authController.login
);

export default router;
