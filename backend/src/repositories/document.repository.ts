import { Types } from "mongoose";
import {
  Document,
  IDocument,
} from "../models/Document.js";

export interface CreateDocumentData {
  userId: Types.ObjectId;
  title: string;
  customer: string;
  issueDate: Date;
  status: "draft" | "finalized";
  lineItems: IDocument["lineItems"];
  subtotalCents: number;
  totalDiscountCents: number;
  totalTaxCents: number;
  grandTotalCents: number;
  finalizedAt?: Date;
}

export const documentRepository = {
  async create(
    data: CreateDocumentData,
  ): Promise<IDocument> {
    const document = await Document.create(data);

    return document;
  },

  async findByIdForUser(
    documentId: string,
    userId: string,
  ): Promise<IDocument | null> {
    return Document.findOne({
      _id: documentId,
      userId,
    });
  },

  async findAllForUser(
    userId: string,
  ): Promise<IDocument[]> {
    return Document.find({
      userId,
    }).sort({
      issueDate: -1,
      createdAt: -1,
    });
  },

  async updateByIdForUser(
    documentId: string,
    userId: string,
    data: Partial<IDocument>,
  ): Promise<IDocument | null> {
    return Document.findOneAndUpdate(
      {
        _id: documentId,
        userId,
      },
      data,
      {
        new: true,
      },
    );
  },

  async deleteByIdForUser(
    documentId: string,
    userId: string,
  ): Promise<IDocument | null> {
    return Document.findOneAndDelete({
      _id: documentId,
      userId,
    });
  },

  async findByDateRangeForUser(
  userId: string,
  startDate: Date,
  endDate: Date,
    ): Promise<IDocument[]> {
    return Document.find({
        userId,
        issueDate: {
        $gte: startDate,
        $lte: endDate,
        },
    }).sort({
        issueDate: 1,
    });
    },
  
};