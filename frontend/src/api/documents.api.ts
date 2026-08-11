import { apiClient } from "./client";
import type { Document } from "../types";

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export interface CreateDocumentInput {
  title: string;
  customer: string;
  issueDate: string;
  lineItems: Array<{
    description: string;
    quantity: number;
    unitPriceCents: number;
    discount?: {
      type: "percent" | "fixed";
      value: number;
    };
    taxPercent?: number;
  }>;
}

export const getDocuments = async (): Promise<Document[]> => {
  const response = await apiClient.get<
    ApiResponse<Document[]>
  >("/documents");

  return response.data.data;
};

export const getDocumentById = async (
  documentId: string,
): Promise<Document> => {
  const response = await apiClient.get<
    ApiResponse<Document>
  >(`/documents/${documentId}`);

  return response.data.data;
};

export const createDocument = async (
  input: CreateDocumentInput,
): Promise<Document> => {
  const response = await apiClient.post<
    ApiResponse<Document>
  >("/documents", input);

  return response.data.data;
};

export const updateDocument = async (
  documentId: string,
  input: CreateDocumentInput,
): Promise<Document> => {
  const response = await apiClient.put<
    ApiResponse<Document>
  >(`/documents/${documentId}`, input);

  return response.data.data;
};

export const finalizeDocument = async (
  documentId: string,
): Promise<Document> => {
  const response = await apiClient.post<
    ApiResponse<Document>
  >(`/documents/${documentId}/finalize`);

  return response.data.data;
};

export const deleteDocument = async (
  documentId: string,
): Promise<void> => {
  await apiClient.delete(`/documents/${documentId}`);
};