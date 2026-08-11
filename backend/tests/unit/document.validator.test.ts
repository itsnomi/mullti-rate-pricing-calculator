import {
  describe,
  expect,
  it,
} from "vitest";

import {
  createDocumentSchema,
  updateDocumentSchema,
} from "../../src/validators/document.validator.js";

describe("createDocumentSchema", () => {
  it("accepts a valid document", () => {
    const result = createDocumentSchema.safeParse({
      title: "August Invoice",
      customer: "Acme LLC",
      issueDate: "2026-08-11",
      lineItems: [
        {
          description: "Widget A",
          quantity: 2,
          unitPriceCents: 10000,
          discount: {
            type: "percent",
            value: 10,
          },
          taxPercent: 5,
        },
      ],
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.issueDate).toBeInstanceOf(Date);
    }
  });

  it("rejects an empty title", () => {
    const result = createDocumentSchema.safeParse({
      title: "",
      customer: "Acme LLC",
      issueDate: "2026-08-11",
      lineItems: [],
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            path: ["title"],
            message: "Title is required",
          }),
        ]),
      );
    }
  });

  it("rejects an empty customer", () => {
    const result = createDocumentSchema.safeParse({
      title: "August Invoice",
      customer: "",
      issueDate: "2026-08-11",
      lineItems: [],
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            path: ["customer"],
            message: "Customer is required",
          }),
        ]),
      );
    }
  });

  it("rejects quantity less than 1", () => {
    const result = createDocumentSchema.safeParse({
      title: "August Invoice",
      customer: "Acme LLC",
      issueDate: "2026-08-11",
      lineItems: [
        {
          description: "Widget A",
          quantity: 0,
          unitPriceCents: 10000,
        },
      ],
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            path: ["lineItems", 0, "quantity"],
            message: "Quantity must be at least 1",
          }),
        ]),
      );
    }
  });

  it("rejects a negative unit price", () => {
    const result = createDocumentSchema.safeParse({
      title: "August Invoice",
      customer: "Acme LLC",
      issueDate: "2026-08-11",
      lineItems: [
        {
          description: "Widget A",
          quantity: 1,
          unitPriceCents: -100,
        },
      ],
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            path: ["lineItems", 0, "unitPriceCents"],
            message: "Unit price cannot be negative",
          }),
        ]),
      );
    }
  });

  it("rejects a percentage discount greater than 100", () => {
    const result = createDocumentSchema.safeParse({
      title: "August Invoice",
      customer: "Acme LLC",
      issueDate: "2026-08-11",
      lineItems: [
        {
          description: "Widget A",
          quantity: 1,
          unitPriceCents: 10000,
          discount: {
            type: "percent",
            value: 120,
          },
        },
      ],
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            path: ["lineItems", 0, "discount", "value"],
            message:
              "Discount percent must be between 0 and 100",
          }),
        ]),
      );
    }
  });

  it("rejects a negative percentage discount", () => {
    const result = createDocumentSchema.safeParse({
      title: "August Invoice",
      customer: "Acme LLC",
      issueDate: "2026-08-11",
      lineItems: [
        {
          description: "Widget A",
          quantity: 1,
          unitPriceCents: 10000,
          discount: {
            type: "percent",
            value: -1,
          },
        },
      ],
    });

    expect(result.success).toBe(false);
  });

  it("rejects a negative fixed discount", () => {
    const result = createDocumentSchema.safeParse({
      title: "August Invoice",
      customer: "Acme LLC",
      issueDate: "2026-08-11",
      lineItems: [
        {
          description: "Widget A",
          quantity: 1,
          unitPriceCents: 10000,
          discount: {
            type: "fixed",
            value: -500,
          },
        },
      ],
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            path: ["lineItems", 0, "discount", "value"],
            message:
              "Fixed discount cannot be negative",
          }),
        ]),
      );
    }
  });

  it("rejects tax greater than 100", () => {
    const result = createDocumentSchema.safeParse({
      title: "August Invoice",
      customer: "Acme LLC",
      issueDate: "2026-08-11",
      lineItems: [
        {
          description: "Widget A",
          quantity: 1,
          unitPriceCents: 10000,
          taxPercent: 120,
        },
      ],
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            path: ["lineItems", 0, "taxPercent"],
            message:
              "Tax percent must be between 0 and 100",
          }),
        ]),
      );
    }
  });

  it("rejects negative tax", () => {
    const result = createDocumentSchema.safeParse({
      title: "August Invoice",
      customer: "Acme LLC",
      issueDate: "2026-08-11",
      lineItems: [
        {
          description: "Widget A",
          quantity: 1,
          unitPriceCents: 10000,
          taxPercent: -5,
        },
      ],
    });

    expect(result.success).toBe(false);
  });

  it("rejects an empty line item description", () => {
    const result = createDocumentSchema.safeParse({
      title: "August Invoice",
      customer: "Acme LLC",
      issueDate: "2026-08-11",
      lineItems: [
        {
          description: "",
          quantity: 1,
          unitPriceCents: 10000,
        },
      ],
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            path: ["lineItems", 0, "description"],
            message: "Description is required",
          }),
        ]),
      );
    }
  });
});

describe("updateDocumentSchema", () => {
  it("accepts valid update data", () => {
    const result = updateDocumentSchema.safeParse({
      title: "Updated Invoice",
      customer: "Updated Customer",
      issueDate: "2026-08-12",
      lineItems: [],
    });

    expect(result.success).toBe(true);
  });
});