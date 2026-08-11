import { documentRepository } from "../repositories/document.repository.js";

export interface SummaryReport {
  documentCount: number;
  grandTotalCents: number;
  totalTaxCents: number;
  totalDiscountCents: number;
}

export const reportService = {
  async getSummary(
    userId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<SummaryReport> {
    const documents =
      await documentRepository.findByDateRangeForUser(
        userId,
        startDate,
        endDate,
      );

    return documents.reduce<SummaryReport>(
      (summary, document) => {
        summary.documentCount += 1;
        summary.grandTotalCents +=
          document.grandTotalCents;
        summary.totalTaxCents +=
          document.totalTaxCents;
        summary.totalDiscountCents +=
          document.totalDiscountCents;

        return summary;
      },
      {
        documentCount: 0,
        grandTotalCents: 0,
        totalTaxCents: 0,
        totalDiscountCents: 0,
      },
    );
  },
};