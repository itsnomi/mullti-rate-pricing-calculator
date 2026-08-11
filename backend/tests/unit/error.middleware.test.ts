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

import { AppError } from "../../src/errors/AppError.js";
import { errorHandler } from "../../src/middlewares/error.middleware.js";

const createMockResponse = () => {
  const res = {} as Response;

  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);

  return res;
};

describe("errorHandler", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns the AppError status code and message", () => {
    const error = new AppError(
      "Document not found",
      404,
    );

    const req = {} as Request;
    const res = createMockResponse();
    const next = vi.fn() as NextFunction;

    errorHandler(
      error,
      req,
      res,
      next,
    );

    expect(res.status).toHaveBeenCalledWith(404);

    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Document not found",
    });
  });

  it("returns 500 for unexpected errors", () => {
    const error = new Error(
      "Database exploded",
    );

    const req = {} as Request;
    const res = createMockResponse();
    const next = vi.fn() as NextFunction;

    errorHandler(
      error,
      req,
      res,
      next,
    );

    expect(res.status).toHaveBeenCalledWith(500);

    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Internal server error",
    });
  });
});