export type DiscountType = "percent" | "fixed";
export type DocumentStatus = "draft" | "finalized";

export interface Discount {
  type: DiscountType;
  value: number;
}

export interface LineItem {
  _id?: string;
  description: string;
  quantity: number;
  unitPriceCents: number;
  discount?: Discount;
  taxPercent?: number;

  subtotalCents?: number;
  discountCents?: number;
  discountedAmountCents?: number;
  taxCents?: number;
  totalCents?: number;
}

export interface Document {
  _id: string;
  title: string;
  customer: string;
  issueDate: string;
  status: DocumentStatus;
  lineItems: LineItem[];

  subtotalCents: number;
  totalDiscountCents: number;
  totalTaxCents: number;
  grandTotalCents: number;

  finalizedAt?: string;
}

export interface AuthUser {
  id: string;
  email: string;
}

export interface AuthResponse {
  user: AuthUser;
  token: string;
}

export interface SummaryReport {
  documentCount: number;
  grandTotalCents: number;
  totalTaxCents: number;
  totalDiscountCents: number;
}