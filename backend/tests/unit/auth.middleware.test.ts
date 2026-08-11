import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import jwt from "jsonwebtoken";

import type {
  NextFunction,
  Request,
  Response,
} from "express";

import { authenticate } from "../../src/middlewares/auth.middleware.js";

process.env.JWT_SECRET = "test-secret";

const createMockResponse = () => {
  const res = {} as Response;

  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);

  return res;
};

describe("authenticate middleware", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("authenticates a valid bearer token", () => {
    const token = jwt.sign(
      {
        email: "test@example.com",
      },
      "test-secret",
      {
        subject: "user-123",
      },
    );

    const req = {
      headers: {
        authorization: `Bearer ${token}`,
      },
    } as Request;

    const res = createMockResponse();
    const next = vi.fn() as NextFunction;

    authenticate(req, res, next);

    expect(req.user).toEqual({
      id: "user-123",
      email: "test@example.com",
    });

    expect(next).toHaveBeenCalledOnce();

    expect(res.status).not.toHaveBeenCalled();
  });

  it("rejects requests without an authorization header", () => {
    const req = {
      headers: {},
    } as Request;

    const res = createMockResponse();
    const next = vi.fn() as NextFunction;

    authenticate(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);

    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Authentication required",
    });

    expect(next).not.toHaveBeenCalled();
  });

  it("rejects an invalid authorization header", () => {
    const req = {
      headers: {
        authorization: "Invalid token",
      },
    } as Request;

    const res = createMockResponse();
    const next = vi.fn() as NextFunction;

    authenticate(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);

    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Invalid authorization header",
    });

    expect(next).not.toHaveBeenCalled();
  });

  it("rejects an invalid token", () => {
    const req = {
      headers: {
        authorization: "Bearer bad-token",
      },
    } as Request;

    const res = createMockResponse();
    const next = vi.fn() as NextFunction;

    authenticate(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);

    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Invalid or expired token",
    });

    expect(next).not.toHaveBeenCalled();
  });
});