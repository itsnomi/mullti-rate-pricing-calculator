import {
  NextFunction,
  Request,
  Response,
} from "express";

import { reportService } from "../services/report.service.js";

export const getSummaryReport = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const userId = req.user!.id;

    const { startDate, endDate } = req.query;

    if (
      typeof startDate !== "string" ||
      typeof endDate !== "string"
    ) {
      res.status(400).json({
        success: false,
        message: "startDate and endDate are required",
      });

      return;
    }

    const parsedStartDate = new Date(startDate);
    const parsedEndDate = new Date(endDate);

    if (
      Number.isNaN(parsedStartDate.getTime()) ||
      Number.isNaN(parsedEndDate.getTime())
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid date range",
      });

      return;
    }

    if (parsedStartDate > parsedEndDate) {
      res.status(400).json({
        success: false,
        message:
          "startDate must be before or equal to endDate",
      });

      return;
    }

    const report = await reportService.getSummary(
      userId,
      parsedStartDate,
      parsedEndDate,
    );

    res.status(200).json({
      success: true,
      data: report,
    });
  } catch (error) {
    next(error);
  }
};