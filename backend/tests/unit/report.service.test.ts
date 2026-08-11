import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { Types } from "mongoose";

import { documentRepository } from "../../src/repositories/document.repository.js";
import { reportService } from "../../src/services/report.service.js";

vi.mock(
  "../../src/repositories/document.repository.js",
  () => ({
    documentRepository: {
      findByDateRangeForUser: vi.fn(),
    },
  }),
);

describe("reportService.getSummary", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns summary totals for documents in the date range", async () => {
    const userId = new Types.ObjectId().toString();

    const startDate = new Date("2026-08-01");
    const endDate = new Date("2026-08-31");

    vi.mocked(
      documentRepository.findByDateRangeForUser,
    ).mockResolvedValue([
      {
        grandTotalCents: 42150,
        totalTaxCents: 1150,
        totalDiscountCents: 4000,
      },
      {
        grandTotalCents: 18900,
        totalTaxCents: 900,
        totalDiscountCents: 2000,
      },
    ] as any);

    const result = await reportService.getSummary(
      userId,
      startDate,
      endDate,
    );

    expect(
      documentRepository.findByDateRangeForUser,
    ).toHaveBeenCalledWith(
      userId,
      startDate,
      endDate,
    );

    expect(result).toEqual({
      documentCount: 2,
      grandTotalCents: 61050,
      totalTaxCents: 2050,
      totalDiscountCents: 6000,
    });
  });

  it("returns zero totals when no documents exist in the date range", async () => {
  const userId = new Types.ObjectId().toString();

  const startDate = new Date("2026-08-01");
  const endDate = new Date("2026-08-31");

  vi.mocked(
    documentRepository.findByDateRangeForUser,
  ).mockResolvedValue([]);

  const result = await reportService.getSummary(
    userId,
    startDate,
    endDate,
  );

  expect(result).toEqual({
    documentCount: 0,
    grandTotalCents: 0,
    totalTaxCents: 0,
    totalDiscountCents: 0,
  });
    });
});