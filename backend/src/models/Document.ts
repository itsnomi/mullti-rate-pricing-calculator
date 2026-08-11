import mongoose, { Schema, Types } from "mongoose";

export type DiscountType = "percent" | "fixed";
export type DocumentStatus = "draft" | "finalized";

export interface IDiscount {
  type: DiscountType;
  value: number;
}

export interface ILineItem {
  _id?: Types.ObjectId;

  description: string;
  quantity: number;
  unitPriceCents: number;

  discount?: IDiscount;
  taxPercent?: number;

  subtotalCents: number;
  discountCents: number;
  discountedAmountCents: number;
  taxCents: number;
  totalCents: number;
}

export interface IDocument {
  userId: Types.ObjectId;

  title: string;
  customer: string;
  issueDate: Date;
  status: DocumentStatus;

  lineItems: ILineItem[];

  subtotalCents: number;
  totalDiscountCents: number;
  totalTaxCents: number;
  grandTotalCents: number;

  finalizedAt?: Date;

  createdAt: Date;
  updatedAt: Date;
}

const discountSchema = new Schema<IDiscount>(
  {
    type: {
      type: String,
      enum: ["percent", "fixed"],
      required: true,
    },

    value: {
      type: Number,
      required: true,
    },
  },
  {
    _id: false,
  },
);

const lineItemSchema = new Schema<ILineItem>(
  {
    description: {
      type: String,
      required: true,
      trim: true,
    },

    quantity: {
      type: Number,
      required: true,
    },

    unitPriceCents: {
      type: Number,
      required: true,
    },

    discount: {
      type: discountSchema,
      required: false,
    },

    taxPercent: {
      type: Number,
      required: false,
    },

    subtotalCents: {
      type: Number,
      required: true,
    },

    discountCents: {
      type: Number,
      required: true,
    },

    discountedAmountCents: {
      type: Number,
      required: true,
    },

    taxCents: {
      type: Number,
      required: true,
    },

    totalCents: {
      type: Number,
      required: true,
    },
  },
  {
    _id: true,
  },
);

const documentSchema = new Schema<IDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    customer: {
      type: String,
      required: true,
      trim: true,
    },

    issueDate: {
      type: Date,
      required: true,
      index: true,
    },

    status: {
      type: String,
      enum: ["draft", "finalized"],
      default: "draft",
      required: true,
      index: true,
    },

    lineItems: {
      type: [lineItemSchema],
      default: [],
    },

    subtotalCents: {
      type: Number,
      default: 0,
      required: true,
    },

    totalDiscountCents: {
      type: Number,
      default: 0,
      required: true,
    },

    totalTaxCents: {
      type: Number,
      default: 0,
      required: true,
    },

    grandTotalCents: {
      type: Number,
      default: 0,
      required: true,
    },

    finalizedAt: {
      type: Date,
      required: false,
    },
  },
  {
    timestamps: true,
  },
);

// Useful for fetching a user's documents in a date range
documentSchema.index({
  userId: 1,
  issueDate: 1,
});

export const Document = mongoose.model<IDocument>(
  "Document",
  documentSchema,
);