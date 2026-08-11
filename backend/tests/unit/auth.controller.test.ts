import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import type {
  NextFunction,
  Request,
  Response,
} from "express";

import {
  login,
  signup,
} from "../../src/controllers/auth.controller.js";

import { authService } from "../../src/services/auth.service.js";

vi.mock(
  "../../src/services/auth.service.js",
  () => ({
    authService: {
      signup: vi.fn(),
      login: vi.fn(),
    },
  }),
);

const createMockResponse = () => {
  const res = {} as Response;

  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);

  return res;
};

describe("signup controller", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 201 when signup succeeds", async () => {
    const req = {
      body: {
        email: "test@example.com",
        password: "Password123!",
      },
    } as Request;

    const res = createMockResponse();
    const next = vi.fn() as NextFunction;

    const mockResult = {
      user: {
        id: "user-123",
        email: "test@example.com",
      },
      token: "jwt-token",
    };

    vi.mocked(
      authService.signup,
    ).mockResolvedValue(mockResult);

    await signup(req, res, next);

    expect(
      authService.signup,
    ).toHaveBeenCalledWith(req.body);

    expect(res.status).toHaveBeenCalledWith(201);

    expect(res.json).toHaveBeenCalledWith({
      success: true,
      data: mockResult,
    });

    expect(next).not.toHaveBeenCalled();
  });

  it("passes signup errors to next", async () => {
    const req = {
      body: {
        email: "test@example.com",
        password: "Password123!",
      },
    } as Request;

    const res = createMockResponse();
    const next = vi.fn() as NextFunction;

    const error = new Error(
      "Email already registered",
    );

    vi.mocked(
      authService.signup,
    ).mockRejectedValue(error);

    await signup(req, res, next);

    expect(next).toHaveBeenCalledWith(error);

    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });
});

describe("login controller", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 200 when login succeeds", async () => {
    const req = {
      body: {
        email: "test@example.com",
        password: "Password123!",
      },
    } as Request;

    const res = createMockResponse();
    const next = vi.fn() as NextFunction;

    const mockResult = {
      user: {
        id: "user-123",
        email: "test@example.com",
      },
      token: "jwt-token",
    };

    vi.mocked(
      authService.login,
    ).mockResolvedValue(mockResult);

    await login(req, res, next);

    expect(
      authService.login,
    ).toHaveBeenCalledWith(req.body);

    expect(res.status).toHaveBeenCalledWith(200);

    expect(res.json).toHaveBeenCalledWith({
      success: true,
      data: mockResult,
    });

    expect(next).not.toHaveBeenCalled();
  });

  it("passes login errors to next", async () => {
    const req = {
      body: {
        email: "test@example.com",
        password: "wrong-password",
      },
    } as Request;

    const res = createMockResponse();
    const next = vi.fn() as NextFunction;

    const error = new Error(
      "Invalid email or password",
    );

    vi.mocked(
      authService.login,
    ).mockRejectedValue(error);

    await login(req, res, next);

    expect(next).toHaveBeenCalledWith(error);

    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });
});