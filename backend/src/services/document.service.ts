import { Types } from "mongoose";

import { documentRepository } from "../repositories/document.repository.js";
import {
  calculateDocumentTotals,
  calculateLineItem,
  Discount,
} from "./calculation.service.js";
import { AppError } from "../errors/AppError.js";

export interface CreateDocumentLineItemInput {
  description: string;
  quantity: number;
  unitPriceCents: number;
  discount?: Discount;
  taxPercent?: number;
}

export interface CreateDocumentInput {
  title: string;
  customer: string;
  issueDate: Date;
  lineItems: CreateDocumentLineItemInput[];
}

export const documentService = {
  async createDocument(
    userId: string,
    input: CreateDocumentInput,
  ) {
    const calculatedLineItems = input.lineItems.map((item) => {
      const calculation = calculateLineItem({
        quantity: item.quantity,
        unitPriceCents: item.unitPriceCents,
        discount: item.discount,
        taxPercent: item.taxPercent,
      });

      return {
        ...item,
        ...calculation,
      };
    });

    const totals = calculateDocumentTotals(
      input.lineItems.map((item) => ({
        quantity: item.quantity,
        unitPriceCents: item.unitPriceCents,
        discount: item.discount,
        taxPercent: item.taxPercent,
      })),
    );

    return documentRepository.create({
      userId: new Types.ObjectId(userId),
      title: input.title,
      customer: input.customer,
      issueDate: input.issueDate,
      status: "draft",
      lineItems: calculatedLineItems,
      subtotalCents: totals.subtotalCents,
      totalDiscountCents: totals.totalDiscountCents,
      totalTaxCents: totals.totalTaxCents,
      grandTotalCents: totals.grandTotalCents,
    });
  },

  async getDocumentById(
  userId: string,
  documentId: string,
    ) {
    const document =
        await documentRepository.findByIdForUser(
        documentId,
        userId,
        );

    if (!document) {
        throw new AppError(
  "Document not found",
  404,
);
    }

    return document;
    },

    async getDocumentsForUser(userId: string) {
  return documentRepository.findAllForUser(userId);
    },



    async updateDocument(
  userId: string,
  documentId: string,
  input: CreateDocumentInput,
) {
  const existingDocument =
    await documentRepository.findByIdForUser(
      documentId,
      userId,
    );

  if (!existingDocument) {
    throw new AppError(
  "Document not found",
  404,
);
  }

  if (existingDocument.status === "finalized") {
    throw new AppError(
  "Finalized documents cannot be edited",
  409,
);
  }

  const calculatedLineItems =
    input.lineItems.map((item) => {
      const calculation = calculateLineItem({
        quantity: item.quantity,
        unitPriceCents: item.unitPriceCents,
        discount: item.discount,
        taxPercent: item.taxPercent,
      });

      return {
        ...item,
        ...calculation,
      };
    });

        const totals = calculateDocumentTotals(
            input.lineItems.map((item) => ({
            quantity: item.quantity,
            unitPriceCents: item.unitPriceCents,
            discount: item.discount,
            taxPercent: item.taxPercent,
            })),
        );

        const updatedDocument =
            await documentRepository.updateByIdForUser(
            documentId,
            userId,
            {
                title: input.title,
                customer: input.customer,
                issueDate: input.issueDate,
                lineItems: calculatedLineItems,
                subtotalCents: totals.subtotalCents,
                totalDiscountCents:
                totals.totalDiscountCents,
                totalTaxCents: totals.totalTaxCents,
                grandTotalCents: totals.grandTotalCents,
            },
            );

        if (!updatedDocument) {
            throw new AppError(
  "Document not found",
  404,
);
        }

        return updatedDocument;
    },



    async finalizeDocument(
        userId: string,
        documentId: string,
        ) {
        const existingDocument =
            await documentRepository.findByIdForUser(
            documentId,
            userId,
            );

        if (!existingDocument) {
            throw new AppError(
  "Document not found",
  404,
);
        }

        if (existingDocument.status === "finalized") {
            throw new AppError(
  "Document is already finalized",
  409,
);
        }

        const finalizedDocument =
            await documentRepository.updateByIdForUser(
            documentId,
            userId,
            {
                status: "finalized",
                finalizedAt: new Date(),
            },
            );

        if (!finalizedDocument) {
            throw new AppError(
  "Document not found",
  404,
);
        }

        return finalizedDocument;
        },

    async deleteDocument(
        userId: string,
        documentId: string,
        ) {
        const existingDocument =
            await documentRepository.findByIdForUser(
            documentId,
            userId,
            );

        if (!existingDocument) {
            throw new AppError(
  "Document not found",
  404,
);
        }

        if (existingDocument.status === "finalized") {
            throw new AppError(
        "Finalized documents cannot be deleted",
        409,
        );
        }

        const deletedDocument =
            await documentRepository.deleteByIdForUser(
            documentId,
            userId,
            );

        if (!deletedDocument) {
            throw new AppError(
  "Document not found",
  404,
);
        }

        return deletedDocument;
    },
    
};


