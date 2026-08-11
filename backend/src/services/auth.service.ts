import bcrypt from "bcrypt";
import jwt, { type SignOptions } from "jsonwebtoken";

import { userRepository } from "../repositories/user.repository.js";
import { AppError } from "../errors/AppError.js";

export interface SignupInput {
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

const generateToken = (
  userId: string,
  email: string,
): string => {
  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    throw new Error("JWT_SECRET is not defined");
  }

  const expiresIn = (
    process.env.JWT_EXPIRES_IN ?? "7d"
  ) as SignOptions["expiresIn"];

  return jwt.sign(
    {
      email,
    },
    jwtSecret,
    {
      subject: userId,
      expiresIn,
    },
  );
};

export const authService = {
  async signup(input: SignupInput) {
    const email = input.email.trim().toLowerCase();

    const existingUser =
      await userRepository.findByEmail(email);

    if (existingUser) {
        throw new AppError(
        "Email already registered",
        409,
        );
    }

    const passwordHash = await bcrypt.hash(
      input.password,
      12,
    );

    const user = await userRepository.create({
      email,
      passwordHash,
    });

    const userId = user._id?.toString() ?? "";

    const token = generateToken(
      userId,
      user.email,
    );

    return {
      user: {
        id: userId,
        email: user.email,
      },
      token,
    };
  },

  async login(input: LoginInput) {
  const email = input.email.trim().toLowerCase();

  const user =
    await userRepository.findByEmail(email);

  if (!user) {
    throw new AppError(
  "Invalid email or password",
  401,
);
  }

  const passwordMatches =
    await bcrypt.compare(
      input.password,
      user.passwordHash,
    );

  if (!passwordMatches) {
    throw new AppError(
  "Invalid email or password",
  401,
);
  }

  const userId = user._id?.toString() ?? "";

  const token = generateToken(
    userId,
    user.email,
  );

  return {
    user: {
      id: userId,
      email: user.email,
    },
    token,
  };
},
};