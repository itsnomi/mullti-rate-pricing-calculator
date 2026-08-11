import { Router } from "express";

import {
  login,
  signup,
} from "../controllers/auth.controller.js";

import { validateRequest } from "../middlewares/validate.middleware.js";

import {
  loginSchema,
  signupSchema,
} from "../validators/auth.validator.js";

const router = Router();

router.post(
  "/signup",
  validateRequest(signupSchema),
  signup,
);

router.post(
  "/login",
  validateRequest(loginSchema),
  login,
);

export default router;