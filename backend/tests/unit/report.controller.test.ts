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

import { getSummaryReport } from "../../src/controllers/report.controller.js";
import { reportService } from "../../src/services/report.service.js";

vi.mock(
  "../../src/services/report.service.js",
  () => ({
    reportService: {
      getSummary: vi.fn(),
    },
  }),
);

const createMockResponse = () => {
  const res = {} as Response;

  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);

  return res;
};

describe("getSummaryReport controller", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 200 with the summary report for a valid date range", async () => {
    const req = {
      user: {
        id: "user-123",
        email: "test@example.com",
      },
      query: {
        startDate: "2026-08-01",
        endDate: "2026-08-31",
      },
    } as unknown as Request;

    const res = createMockResponse();
    const next = vi.fn() as NextFunction;

    const mockReport = {
      documentCount: 2,
      grandTotalCents: 61050,
      totalTaxCents: 2050,
      totalDiscountCents: 6000,
    };

    vi.mocked(
      reportService.getSummary,
    ).mockResolvedValue(mockReport);

    await getSummaryReport(req, res, next);

    expect(
      reportService.getSummary,
    ).toHaveBeenCalledWith(
      "user-123",
      new Date("2026-08-01"),
      new Date("2026-08-31"),
    );

    expect(res.status).toHaveBeenCalledWith(200);

    expect(res.json).toHaveBeenCalledWith({
      success: true,
      data: mockReport,
    });

    expect(next).not.toHaveBeenCalled();
  });

  it("returns 400 when startDate or endDate is missing", async () => {
    const req = {
      user: {
        id: "user-123",
        email: "test@example.com",
      },
      query: {
        startDate: "2026-08-01",
      },
    } as unknown as Request;

    const res = createMockResponse();
    const next = vi.fn() as NextFunction;

    await getSummaryReport(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);

    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "startDate and endDate are required",
    });

    expect(
      reportService.getSummary,
    ).not.toHaveBeenCalled();

    expect(next).not.toHaveBeenCalled();
  });

  it("returns 400 when the date range contains invalid dates", async () => {
    const req = {
      user: {
        id: "user-123",
        email: "test@example.com",
      },
      query: {
        startDate: "not-a-date",
        endDate: "2026-08-31",
      },
    } as unknown as Request;

    const res = createMockResponse();
    const next = vi.fn() as NextFunction;

    await getSummaryReport(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);

    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Invalid date range",
    });

    expect(
      reportService.getSummary,
    ).not.toHaveBeenCalled();

    expect(next).not.toHaveBeenCalled();
  });

  it("returns 400 when startDate is after endDate", async () => {
    const req = {
      user: {
        id: "user-123",
        email: "test@example.com",
      },
      query: {
        startDate: "2026-08-31",
        endDate: "2026-08-01",
      },
    } as unknown as Request;

    const res = createMockResponse();
    const next = vi.fn() as NextFunction;

    await getSummaryReport(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);

    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message:
        "startDate must be before or equal to endDate",
    });

    expect(
      reportService.getSummary,
    ).not.toHaveBeenCalled();

    expect(next).not.toHaveBeenCalled();
  });

  it("passes service errors to next", async () => {
    const req = {
      user: {
        id: "user-123",
        email: "test@example.com",
      },
      query: {
        startDate: "2026-08-01",
        endDate: "2026-08-31",
      },
    } as unknown as Request;

    const res = createMockResponse();
    const next = vi.fn() as NextFunction;

    const error = new Error("Report failed");

    vi.mocked(
      reportService.getSummary,
    ).mockRejectedValue(error);

    await getSummaryReport(req, res, next);

    expect(next).toHaveBeenCalledWith(error);

    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });
});