
import { RequestHandler } from "express";
import { authService } from "./auth.service.js";
import { SignupInput, LoginInput } from "./auth.validation.js";


const signup: RequestHandler = async (req, res) => {
  const result = await authService.signup(
    req.body as SignupInput
  );

  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: result,
  });
};

const login: RequestHandler = async (req, res) => {
  const result = await authService.login(
    req.body as LoginInput
  );

  res.status(200).json({
    success: true,
    message: "Login successful",
    data: result,
  });
};

export const authController = {
  signup,
  login,
};
