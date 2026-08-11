import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  ArrowLeft,
  Plus,
  Save,
  Trash2,
  CheckCircle2,
} from "lucide-react";

import {
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  createDocument,
  finalizeDocument,
  getDocumentById,
  updateDocument,
} from "@/api/documents.api";

import type {
  DiscountType,
  Document,
} from "@/types";

import { Badge } from "@/components/ui/badge";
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

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { Separator } from "@/components/ui/separator";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface EditableLineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  discountType: DiscountType | "none";
  discountValue: number;
  taxPercent: number;
}

const emptyLineItem = (): EditableLineItem => ({
  description: "",
  quantity: 1,
  unitPrice: 0,
  discountType: "none",
  discountValue: 0,
  taxPercent: 0,
});

const formatMoney = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);

const DocumentEditorPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const isNew = !id;

  const [document, setDocument] =
    useState<Document | null>(null);

  const [title, setTitle] = useState("");
  const [customer, setCustomer] = useState("");
  const [issueDate, setIssueDate] = useState(
    new Date().toISOString().slice(0, 10),
  );

  const [lineItems, setLineItems] = useState<
    EditableLineItem[]
  >([emptyLineItem()]);

  const [loading, setLoading] =
    useState(Boolean(id));

  const [saving, setSaving] = useState(false);
  const [finalizing, setFinalizing] =
    useState(false);

  const [error, setError] = useState("");

  const isFinalized =
    document?.status === "finalized";

  useEffect(() => {
    if (!id) {
      return;
    }

    const loadDocument = async () => {
      try {
        setLoading(true);
        setError("");

        const result =
          await getDocumentById(id);

        setDocument(result);
        setTitle(result.title);
        setCustomer(result.customer);

        setIssueDate(
          new Date(result.issueDate)
            .toISOString()
            .slice(0, 10),
        );

        setLineItems(
          result.lineItems.map((item) => ({
            description: item.description,
            quantity: item.quantity,
            unitPrice:
              item.unitPriceCents / 100,
            discountType:
              item.discount?.type ??
              "none",
            discountValue:
              item.discount
                ? item.discount.type ===
                  "fixed"
                  ? item.discount.value /
                    100
                  : item.discount.value
                : 0,
            taxPercent:
              item.taxPercent ?? 0,
          })),
        );
      } catch {
        setError(
          "Unable to load document.",
        );
      } finally {
        setLoading(false);
      }
    };

    void loadDocument();
  }, [id]);

  const preview = useMemo(() => {
    return lineItems.reduce(
      (totals, item) => {
        const unitPriceCents =
          Math.round(
            item.unitPrice * 100,
          );

        const subtotalCents =
          item.quantity *
          unitPriceCents;

        let discountCents = 0;

        if (
          item.discountType ===
          "percent"
        ) {
          discountCents =
            Math.round(
              (subtotalCents *
                item.discountValue) /
                100,
            );
        }

        if (
          item.discountType === "fixed"
        ) {
          discountCents =
            Math.round(
              item.discountValue * 100,
            );
        }

        const discountedAmountCents =
          subtotalCents -
          discountCents;

        const taxCents =
          Math.round(
            (discountedAmountCents *
              item.taxPercent) /
              100,
          );

        const totalCents =
          discountedAmountCents +
          taxCents;

        totals.subtotalCents +=
          subtotalCents;

        totals.discountCents +=
          discountCents;

        totals.taxCents += taxCents;
        totals.totalCents += totalCents;

        return totals;
      },
      {
        subtotalCents: 0,
        discountCents: 0,
        taxCents: 0,
        totalCents: 0,
      },
    );
  }, [lineItems]);

  const updateLineItem = <
    K extends keyof EditableLineItem,
  >(
    index: number,
    field: K,
    value: EditableLineItem[K],
  ) => {
    setLineItems((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index
          ? {
              ...item,
              [field]: value,
            }
          : item,
      ),
    );
  };

  const addLineItem = () => {
    setLineItems((current) => [
      ...current,
      emptyLineItem(),
    ]);
  };

  const removeLineItem = (
    index: number,
  ) => {
    setLineItems((current) =>
      current.filter(
        (_, itemIndex) =>
          itemIndex !== index,
      ),
    );
  };

  const buildPayload = () => ({
    title,
    customer,
    issueDate,

    lineItems: lineItems.map(
      (item) => {
        const payload: {
          description: string;
          quantity: number;
          unitPriceCents: number;
          discount?: {
            type:
              | "percent"
              | "fixed";
            value: number;
          };
          taxPercent?: number;
        } = {
          description:
            item.description.trim(),
          quantity: item.quantity,
          unitPriceCents:
            Math.round(
              item.unitPrice * 100,
            ),
        };

        if (
          item.discountType !==
          "none"
        ) {
          payload.discount = {
            type: item.discountType,

            value:
              item.discountType ===
              "fixed"
                ? Math.round(
                    item.discountValue *
                      100,
                  )
                : item.discountValue,
          };
        }

        if (item.taxPercent > 0) {
          payload.taxPercent =
            item.taxPercent;
        }

        return payload;
      },
    ),
  });

  const handleSave = async () => {
    try {
      setSaving(true);
      setError("");

      const payload =
        buildPayload();

      if (isNew) {
        const created =
          await createDocument(
            payload,
          );

        navigate(
          `/documents/${created._id}`,
        );

        return;
      }

      if (!id) {
        return;
      }

      const updated =
        await updateDocument(
          id,
          payload,
        );

      setDocument(updated);

      navigate(
        `/documents/${updated._id}`,
      );
    } catch (error: any) {
      setError(
        error?.response?.data?.message ??
          "Unable to save document.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleFinalize =
    async () => {
      if (!id) {
        return;
      }

      try {
        setFinalizing(true);
        setError("");

        const result =
          await finalizeDocument(id);

        setDocument(result);
      } catch (error: any) {
        setError(
          error?.response?.data?.message ??
            "Unable to finalize document.",
        );
      } finally {
        setFinalizing(false);
      }
    };

  if (loading) {
    return (
      <div className="py-20 text-center text-muted-foreground">
        Loading document...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="icon"
            onClick={() =>
              navigate("/documents")
            }
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>

          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-semibold tracking-tight">
                {isNew
                  ? "New Document"
                  : document?.title ??
                    "Document"}
              </h1>

              {document && (
                <Badge
                  variant={
                    document.status ===
                    "finalized"
                      ? "default"
                      : "secondary"
                  }
                >
                  {document.status}
                </Badge>
              )}
            </div>

            <p className="mt-1 text-sm text-muted-foreground">
              {isNew
                ? "Create a pricing document with line items."
                : isFinalized
                  ? "This document is finalized and read-only."
                  : "Update pricing details and line items."}
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          {!isNew &&
            !isFinalized && (
              <Button
                variant="outline"
                onClick={() =>
                  void handleFinalize()
                }
                disabled={finalizing}
              >
                <CheckCircle2 className="mr-2 h-4 w-4" />

                {finalizing
                  ? "Finalizing..."
                  : "Finalize"}
              </Button>
            )}

          {!isFinalized && (
            <Button
              onClick={() =>
                void handleSave()
              }
              disabled={saving}
            >
              <Save className="mr-2 h-4 w-4" />

              {saving
                ? "Saving..."
                : isNew
                  ? "Create Document"
                  : "Save Changes"}
            </Button>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>
                Document Details
              </CardTitle>

              <CardDescription>
                Basic information for this
                document.
              </CardDescription>
            </CardHeader>

            <CardContent className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="title">
                  Title
                </Label>

                <Input
                  id="title"
                  value={title}
                  disabled={isFinalized}
                  onChange={(event) =>
                    setTitle(
                      event.target.value,
                    )
                  }
                  placeholder="August Invoice"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="customer">
                  Customer
                </Label>

                <Input
                  id="customer"
                  value={customer}
                  disabled={isFinalized}
                  onChange={(event) =>
                    setCustomer(
                      event.target.value,
                    )
                  }
                  placeholder="Acme LLC"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="issueDate">
                  Issue Date
                </Label>

                <Input
                  id="issueDate"
                  type="date"
                  value={issueDate}
                  disabled={isFinalized}
                  onChange={(event) =>
                    setIssueDate(
                      event.target.value,
                    )
                  }
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>
                  Line Items
                </CardTitle>

                <CardDescription>
                  Add pricing, discounts,
                  and tax per line.
                </CardDescription>
              </div>

              {!isFinalized && (
                <Button
                  variant="outline"
                  onClick={addLineItem}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Line
                </Button>
              )}
            </CardHeader>

            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="min-w-[180px]">
                        Description
                      </TableHead>

                      <TableHead className="w-[90px]">
                        Qty
                      </TableHead>

                      <TableHead className="w-[130px]">
                        Unit Price
                      </TableHead>

                      <TableHead className="w-[130px]">
                        Discount
                      </TableHead>

                      <TableHead className="w-[120px]">
                        Value
                      </TableHead>

                      <TableHead className="w-[100px]">
                        Tax %
                      </TableHead>

                      {!isFinalized && (
                        <TableHead className="w-12" />
                      )}
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {lineItems.map(
                      (item, index) => (
                        <TableRow key={index}>
                          <TableCell>
                            <Input
                              value={
                                item.description
                              }
                              disabled={
                                isFinalized
                              }
                              onChange={(
                                event,
                              ) =>
                                updateLineItem(
                                  index,
                                  "description",
                                  event.target
                                    .value,
                                )
                              }
                            />
                          </TableCell>

                          <TableCell>
                            <Input
                              type="number"
                              min={1}
                              value={
                                item.quantity
                              }
                              disabled={
                                isFinalized
                              }
                              onChange={(
                                event,
                              ) =>
                                updateLineItem(
                                  index,
                                  "quantity",
                                  Number(
                                    event
                                      .target
                                      .value,
                                  ),
                                )
                              }
                            />
                          </TableCell>

                          <TableCell>
                            <Input
                              type="number"
                              min={0}
                              step="0.01"
                              value={
                                item.unitPrice
                              }
                              disabled={
                                isFinalized
                              }
                              onChange={(
                                event,
                              ) =>
                                updateLineItem(
                                  index,
                                  "unitPrice",
                                  Number(
                                    event
                                      .target
                                      .value,
                                  ),
                                )
                              }
                            />
                          </TableCell>

                          <TableCell>
                            <Select
                              value={
                                item.discountType
                              }
                              disabled={
                                isFinalized
                              }
                              onValueChange={(
                                value,
                              ) =>
                                updateLineItem(
                                  index,
                                  "discountType",
                                  value as
                                    | DiscountType
                                    | "none",
                                )
                              }
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>

                              <SelectContent>
                                <SelectItem value="none">
                                  None
                                </SelectItem>

                                <SelectItem value="percent">
                                  Percent
                                </SelectItem>

                                <SelectItem value="fixed">
                                  Fixed
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </TableCell>

                          <TableCell>
                            <Input
                              type="number"
                              min={0}
                              step={
                                item.discountType ===
                                "fixed"
                                  ? "0.01"
                                  : "1"
                              }
                              value={
                                item.discountValue
                              }
                              disabled={
                                isFinalized ||
                                item.discountType ===
                                  "none"
                              }
                              onChange={(
                                event,
                              ) =>
                                updateLineItem(
                                  index,
                                  "discountValue",
                                  Number(
                                    event
                                      .target
                                      .value,
                                  ),
                                )
                              }
                            />
                          </TableCell>

                          <TableCell>
                            <Input
                              type="number"
                              min={0}
                              max={100}
                              value={
                                item.taxPercent
                              }
                              disabled={
                                isFinalized
                              }
                              onChange={(
                                event,
                              ) =>
                                updateLineItem(
                                  index,
                                  "taxPercent",
                                  Number(
                                    event
                                      .target
                                      .value,
                                  ),
                                )
                              }
                            />
                          </TableCell>

                          {!isFinalized && (
                            <TableCell>
                              <Button
                                variant="ghost"
                                size="icon"
                                disabled={
                                  lineItems.length ===
                                  1
                                }
                                onClick={() =>
                                  removeLineItem(
                                    index,
                                  )
                                }
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          )}
                        </TableRow>
                      ),
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="h-fit lg:sticky lg:top-24">
          <CardHeader>
            <CardTitle>
              Summary
            </CardTitle>

            <CardDescription>
              Live preview of document totals.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">
                Subtotal
              </span>

              <span>
                {formatMoney(
                  preview.subtotalCents /
                    100,
                )}
              </span>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">
                Discount
              </span>

              <span>
                -
                {formatMoney(
                  preview.discountCents /
                    100,
                )}
              </span>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">
                Tax
              </span>

              <span>
                {formatMoney(
                  preview.taxCents / 100,
                )}
              </span>
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <span className="font-medium">
                Grand Total
              </span>

              <span className="text-xl font-semibold">
                {formatMoney(
                  preview.totalCents /
                    100,
                )}
              </span>
            </div>

            <p className="text-xs text-muted-foreground">
              Preview only. Final totals are
              recalculated and validated by the
              server when the document is saved.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DocumentEditorPage;