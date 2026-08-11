import { useState } from "react";
import {
  CalendarDays,
  FileText,
  Percent,
  ReceiptText,
  WalletCards,
} from "lucide-react";

import { getSummaryReport } from "@/api/reports.api";
import type { SummaryReport } from "@/types";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const formatMoney = (
  cents: number,
): string => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
};

const getDefaultStartDate = () => {
  const date = new Date();

  date.setDate(1);

  return date
    .toISOString()
    .slice(0, 10);
};

const getDefaultEndDate = () => {
  return new Date()
    .toISOString()
    .slice(0, 10);
};

const ReportPage = () => {
  const [startDate, setStartDate] =
    useState(getDefaultStartDate);

  const [endDate, setEndDate] =
    useState(getDefaultEndDate);

  const [report, setReport] =
    useState<SummaryReport | null>(null);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const handleGenerateReport =
    async () => {
      try {
        setLoading(true);
        setError("");

        const result =
          await getSummaryReport(
            startDate,
            endDate,
          );

        setReport(result);
      } catch (error: any) {
        setError(
          error?.response?.data?.message ??
            "Unable to generate report.",
        );
      } finally {
        setLoading(false);
      }
    };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">
          Reports
        </h1>

        <p className="mt-1 text-sm text-muted-foreground">
          View pricing totals for a selected
          issue-date range.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>
            Date Range
          </CardTitle>

          <CardDescription>
            Select the issue dates to include
            in the summary.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="flex flex-col gap-4 md:flex-row md:items-end">
            <div className="w-full space-y-2 md:max-w-xs">
              <Label htmlFor="startDate">
                Start Date
              </Label>

              <Input
                id="startDate"
                type="date"
                value={startDate}
                onChange={(event) =>
                  setStartDate(
                    event.target.value,
                  )
                }
              />
            </div>

            <div className="w-full space-y-2 md:max-w-xs">
              <Label htmlFor="endDate">
                End Date
              </Label>

              <Input
                id="endDate"
                type="date"
                value={endDate}
                onChange={(event) =>
                  setEndDate(
                    event.target.value,
                  )
                }
              />
            </div>

            <Button
              onClick={() =>
                void handleGenerateReport()
              }
              disabled={
                loading ||
                !startDate ||
                !endDate
              }
            >
              <CalendarDays className="mr-2 h-4 w-4" />

              {loading
                ? "Generating..."
                : "Generate Report"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {!report && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
              <ReceiptText className="h-6 w-6 text-muted-foreground" />
            </div>

            <h3 className="mt-4 text-lg font-medium">
              No report generated
            </h3>

            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              Choose a date range and generate
              a report to view document totals.
            </p>
          </CardContent>
        </Card>
      )}

      {report && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Documents
              </CardTitle>

              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>

            <CardContent>
              <div className="text-3xl font-semibold">
                {report.documentCount}
              </div>

              <p className="mt-1 text-xs text-muted-foreground">
                Documents in selected range
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Grand Total
              </CardTitle>

              <WalletCards className="h-4 w-4 text-muted-foreground" />
            </CardHeader>

            <CardContent>
              <div className="text-3xl font-semibold">
                {formatMoney(
                  report.grandTotalCents,
                )}
              </div>

              <p className="mt-1 text-xs text-muted-foreground">
                Combined document total
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Tax
              </CardTitle>

              <ReceiptText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>

            <CardContent>
              <div className="text-3xl font-semibold">
                {formatMoney(
                  report.totalTaxCents,
                )}
              </div>

              <p className="mt-1 text-xs text-muted-foreground">
                Tax across all documents
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Discount
              </CardTitle>

              <Percent className="h-4 w-4 text-muted-foreground" />
            </CardHeader>

            <CardContent>
              <div className="text-3xl font-semibold">
                {formatMoney(
                  report.totalDiscountCents,
                )}
              </div>

              <p className="mt-1 text-xs text-muted-foreground">
                Discounts applied in range
              </p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default ReportPage;