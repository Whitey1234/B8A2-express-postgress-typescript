
import bcrypt from "bcrypt";
import jwt, { SignOptions } from "jsonwebtoken";

import { authRepository } from "./auth.repository.js";
import { SignupInput, LoginInput } from "./auth.validation.js";
import { IJwtPayload } from "../../types/index.js";
import { env } from "../../config/env.js";
import AppError from "../../utils/AppError.js";


const signup = async (payload: SignupInput) => {
  const { name, email, password, role } = payload;


  const existingUser = await authRepository.findUserByEmail(email);

  if (existingUser) {
    throw new AppError(409, "Email already registered");
  }


  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    const newUser = await authRepository.createUser({
      name,
      email,
      password: hashedPassword,
      role: role ?? "attendee",
    });

    return newUser;
  } catch (error) {
  
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      throw new AppError(409, "Email already registered");
    }

    throw error;
  }
};


const login = async (payload: LoginInput) => {
  const { email, password } = payload;

  
  const user = await authRepository.findUserByEmail(email);

  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }

  const isPasswordMatched = await bcrypt.compare(
    password,
    user.password
  );

  if (!isPasswordMatched) {
    throw new AppError(401, "Invalid email or password");
  }


  const jwtPayload: IJwtPayload = {
    id: user.id,
    role: user.role,
  };

 
  const token = jwt.sign(
    jwtPayload,
    env.jwtSecret,
    {
      expiresIn: env.jwtExpiresIn as SignOptions["expiresIn"],
    }
  );

  
  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

export const authService = {
  signup,
  login,
};
