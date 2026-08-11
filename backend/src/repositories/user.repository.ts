import { User, IUser } from "../models/User.js";

export interface CreateUserData {
  email: string;
  passwordHash: string;
}

export const userRepository = {
  async create(data: CreateUserData): Promise<IUser> {
    return User.create(data);
  },

  async findByEmail(
    email: string,
  ): Promise<IUser | null> {
    return User.findOne({
      email,
    });
  },

  async findById(
    userId: string,
  ): Promise<IUser | null> {
    return User.findById(userId);
  },
};