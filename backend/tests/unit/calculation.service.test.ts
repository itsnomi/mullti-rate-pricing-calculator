import { describe, expect, it } from "vitest";

import {
  calculateLineItem,
  calculateDocumentTotals,
} from "../../src/services/calculation.service.js";

describe("calculateLineItem", () => {
  it("calculates subtotal for a line without discount or tax", () => {
    const result = calculateLineItem({
      quantity: 2,
      unitPriceCents: 10000,
    });

    expect(result).toEqual({
      subtotalCents: 20000,
      discountCents: 0,
      discountedAmountCents: 20000,
      taxCents: 0,
      totalCents: 20000,
    });
  });

  it("applies a percentage discount to the line subtotal", () => {
  const result = calculateLineItem({
    quantity: 2,
    unitPriceCents: 10000,
    discount: {
      type: "percent",
      value: 10,
    },
  });

  expect(result).toEqual({
    subtotalCents: 20000,
    discountCents: 2000,
    discountedAmountCents: 18000,
    taxCents: 0,
    totalCents: 18000,
  });
});



it("applies a fixed discount to the line subtotal", () => {
  const result = calculateLineItem({
    quantity: 1,
    unitPriceCents: 20000,
    discount: {
      type: "fixed",
      value: 2000,
    },
  });

  expect(result).toEqual({
    subtotalCents: 20000,
    discountCents: 2000,
    discountedAmountCents: 18000,
    taxCents: 0,
    totalCents: 18000,
  });
});


it("applies tax to the line amount", () => {
  const result = calculateLineItem({
    quantity: 1,
    unitPriceCents: 5000,
    taxPercent: 5,
  });

  expect(result).toEqual({
    subtotalCents: 5000,
    discountCents: 0,
    discountedAmountCents: 5000,
    taxCents: 250,
    totalCents: 5250,
  });
});

it("applies tax after percentage discount", () => {
  const result = calculateLineItem({
    quantity: 2,
    unitPriceCents: 10000,
    discount: {
      type: "percent",
      value: 10,
    },
    taxPercent: 5,
  });

  expect(result).toEqual({
    subtotalCents: 20000,
    discountCents: 2000,
    discountedAmountCents: 18000,
    taxCents: 900,
    totalCents: 18900,
  });
});


it("applies tax after fixed discount", () => {
  const result = calculateLineItem({
    quantity: 1,
    unitPriceCents: 20000,
    discount: {
      type: "fixed",
      value: 2000,
    },
    taxPercent: 10,
  });

  expect(result).toEqual({
    subtotalCents: 20000,
    discountCents: 2000,
    discountedAmountCents: 18000,
    taxCents: 1800,
    totalCents: 19800,
  });
});

it("rejects a fixed discount greater than the line subtotal", () => {
  expect(() =>
    calculateLineItem({
      quantity: 1,
      unitPriceCents: 10000,
      discount: {
        type: "fixed",
        value: 12000,
      },
    }),
  ).toThrow(
    "Fixed discount cannot exceed line subtotal",
  );
});

it("rejects a percentage discount greater than 100", () => {
  expect(() =>
    calculateLineItem({
      quantity: 1,
      unitPriceCents: 10000,
      discount: {
        type: "percent",
        value: 110,
      },
    }),
  ).toThrow("Discount percent must be between 0 and 100");
});

it("rejects a negative percentage discount", () => {
  expect(() =>
    calculateLineItem({
      quantity: 1,
      unitPriceCents: 10000,
      discount: {
        type: "percent",
        value: -10,
      },
    }),
  ).toThrow("Discount percent must be between 0 and 100");
});

it("rejects a tax percentage greater than 100", () => {
  expect(() =>
    calculateLineItem({
      quantity: 1,
      unitPriceCents: 10000,
      taxPercent: 120,
    }),
  ).toThrow("Tax percent must be between 0 and 100");
});

it("rejects a negative tax percentage", () => {
  expect(() =>
    calculateLineItem({
      quantity: 1,
      unitPriceCents: 10000,
      taxPercent: -5,
    }),
  ).toThrow("Tax percent must be between 0 and 100");
});

it("rejects quantity less than 1", () => {
  expect(() =>
    calculateLineItem({
      quantity: 0,
      unitPriceCents: 10000,
    }),
  ).toThrow("Quantity must be at least 1");
});

it("rejects a negative unit price", () => {
  expect(() =>
    calculateLineItem({
      quantity: 1,
      unitPriceCents: -100,
    }),
  ).toThrow("Unit price cannot be negative");
});

it("rejects a negative fixed discount", () => {
  expect(() =>
    calculateLineItem({
      quantity: 1,
      unitPriceCents: 10000,
      discount: {
        type: "fixed",
        value: -500,
      },
    }),
  ).toThrow("Fixed discount cannot be negative");
});

});


describe("calculateDocumentTotals", () => {
  it("calculates totals across multiple line items", () => {
    const result = calculateDocumentTotals([
      {
        quantity: 2,
        unitPriceCents: 10000,
        discount: {
          type: "percent",
          value: 10,
        },
        taxPercent: 5,
      },
      {
        quantity: 1,
        unitPriceCents: 5000,
        taxPercent: 5,
      },
      {
        quantity: 1,
        unitPriceCents: 20000,
        discount: {
          type: "fixed",
          value: 2000,
        },
      },
    ]);

    expect(result).toEqual({
      subtotalCents: 45000,
      totalDiscountCents: 4000,
      totalTaxCents: 1150,
      grandTotalCents: 42150,
    });
  });

  it("returns zero totals for an empty document", () => {
  const result = calculateDocumentTotals([]);

  expect(result).toEqual({
    subtotalCents: 0,
    totalDiscountCents: 0,
    totalTaxCents: 0,
    grandTotalCents: 0,
  });
});
});