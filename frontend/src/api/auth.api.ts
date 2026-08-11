import { apiClient } from "./client";
import type { AuthResponse } from "../types";

interface SignupInput {
  email: string;
  password: string;
}

interface LoginInput {
  email: string;
  password: string;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export const signup = async (
  input: SignupInput,
): Promise<AuthResponse> => {
  const response = await apiClient.post<
    ApiResponse<AuthResponse>
  >("/auth/signup", input);

  return response.data.data;
};

export const login = async (
  input: LoginInput,
): Promise<AuthResponse> => {
  const response = await apiClient.post<
    ApiResponse<AuthResponse>
  >("/auth/login", input);

  return response.data.data;
};