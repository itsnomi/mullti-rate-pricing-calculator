import { apiClient } from "./client";
import type { SummaryReport } from "@/types";

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export const getSummaryReport = async (
  startDate: string,
  endDate: string,
): Promise<SummaryReport> => {
  const response = await apiClient.get<
    ApiResponse<SummaryReport>
  >("/reports/summary", {
    params: {
      startDate,
      endDate,
    },
  });

  return response.data.data;
};