export interface Discount {
  type: "percent" | "fixed";
  value: number;
}

export interface CalculateLineItemInput {
  quantity: number;
  unitPriceCents: number;
  discount?: Discount;
  taxPercent?: number;
}

export interface LineCalculation {
  subtotalCents: number;
  discountCents: number;
  discountedAmountCents: number;
  taxCents: number;
  totalCents: number;
}

export interface DocumentTotals {
  subtotalCents: number;
  totalDiscountCents: number;
  totalTaxCents: number;
  grandTotalCents: number;
}

export const calculateLineItem = (
  input: CalculateLineItemInput,
): LineCalculation => {
  const subtotalCents = input.quantity * input.unitPriceCents;

  if (input.quantity < 1) {
  throw new Error("Quantity must be at least 1");
    }

    if (input.unitPriceCents < 0) {
    throw new Error("Unit price cannot be negative");
    }

    if (
    input.discount?.type === "fixed" &&
    input.discount.value < 0
    ) {
    throw new Error("Fixed discount cannot be negative");
    }

  if (
    input.discount?.type === "percent" &&
    (input.discount.value < 0 || input.discount.value > 100)
  ) {
    throw new Error(
      "Discount percent must be between 0 and 100",
    );
  }

  if (
    input.taxPercent !== undefined &&
    (input.taxPercent < 0 || input.taxPercent > 100)
  ) {
    throw new Error(
      "Tax percent must be between 0 and 100",
    );
  }

  let discountCents = 0;

  if (input.discount?.type === "percent") {
    discountCents = Math.round(
      (subtotalCents * input.discount.value) / 100,
    );
  }

  if (input.discount?.type === "fixed") {
    if (input.discount.value > subtotalCents) {
      throw new Error(
        "Fixed discount cannot exceed line subtotal",
      );
    }

    discountCents = input.discount.value;
  }

  const discountedAmountCents = subtotalCents - discountCents;

  let taxCents = 0;

  if (input.taxPercent !== undefined) {
    taxCents = Math.round(
      (discountedAmountCents * input.taxPercent) / 100,
    );
  }

  const totalCents = discountedAmountCents + taxCents;

  return {
    subtotalCents,
    discountCents,
    discountedAmountCents,
    taxCents,
    totalCents,
  };
};

export const calculateDocumentTotals = (
  lineItems: CalculateLineItemInput[],
): DocumentTotals => {
  return lineItems.reduce<DocumentTotals>(
    (totals, item) => {
      const line = calculateLineItem(item);

      totals.subtotalCents += line.subtotalCents;
      totals.totalDiscountCents += line.discountCents;
      totals.totalTaxCents += line.taxCents;
      totals.grandTotalCents += line.totalCents;

      return totals;
    },
    {
      subtotalCents: 0,
      totalDiscountCents: 0,
      totalTaxCents: 0,
      grandTotalCents: 0,
    },
  );
};