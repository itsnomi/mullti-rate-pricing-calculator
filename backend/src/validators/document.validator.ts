import { z } from "zod";

const discountSchema = z
  .object({
    type: z.enum(["percent", "fixed"]),
    value: z.number(),
  })
  .superRefine((discount, ctx) => {
    if (
      discount.type === "percent" &&
      (discount.value < 0 || discount.value > 100)
    ) {
      ctx.addIssue({
        code: "custom",
        message:
          "Discount percent must be between 0 and 100",
        path: ["value"],
      });
    }

    if (
      discount.type === "fixed" &&
      discount.value < 0
    ) {
      ctx.addIssue({
        code: "custom",
        message:
          "Fixed discount cannot be negative",
        path: ["value"],
      });
    }
  });

  
const lineItemSchema = z.object({
  description: z
    .string()
    .trim()
    .min(1, "Description is required"),

  quantity: z
    .number()
    .min(1, "Quantity must be at least 1"),

  unitPriceCents: z
    .number()
    .min(0, "Unit price cannot be negative"),

  discount: discountSchema.optional(),

  taxPercent: z
    .number()
    .min(0, "Tax percent must be between 0 and 100")
    .max(100, "Tax percent must be between 0 and 100")
    .optional(),
});

export const createDocumentSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required"),

  customer: z
    .string()
    .trim()
    .min(1, "Customer is required"),

  issueDate: z.coerce.date(),

  lineItems: z.array(lineItemSchema),
});

export const updateDocumentSchema = createDocumentSchema;