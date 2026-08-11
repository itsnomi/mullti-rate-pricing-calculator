import {
  NextFunction,
  Request,
  Response,
} from "express";

import { documentService } from "../services/document.service.js";

interface DocumentParams {
  id: string;
}

export const createDocument = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const userId = req.user!.id;

    const document =
      await documentService.createDocument(
        userId,
        req.body,
      );

    res.status(201).json({
      success: true,
      data: document,
    });
  } catch (error) {
    next(error);
  }
};

export const getDocuments = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const userId = req.user!.id;

    const documents =
      await documentService.getDocumentsForUser(
        userId,
      );

    res.status(200).json({
      success: true,
      data: documents,
    });
  } catch (error) {
    next(error);
  }
};

export const getDocumentById = async (
  req: Request<DocumentParams>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const userId = req.user!.id;
    const documentId = req.params.id;

    const document =
      await documentService.getDocumentById(
        userId,
        documentId,
      );

    res.status(200).json({
      success: true,
      data: document,
    });
  } catch (error) {
    next(error);
  }
};

export const updateDocument = async (
  req: Request<DocumentParams>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const userId = req.user!.id;
    const documentId = req.params.id;

    const document =
      await documentService.updateDocument(
        userId,
        documentId,
        req.body,
      );

    res.status(200).json({
      success: true,
      data: document,
    });
  } catch (error) {
    next(error);
  }
};

export const finalizeDocument = async (
  req: Request<DocumentParams>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const userId = req.user!.id;
    const documentId = req.params.id;

    const document =
      await documentService.finalizeDocument(
        userId,
        documentId,
      );

    res.status(200).json({
      success: true,
      data: document,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteDocument = async (
  req: Request<DocumentParams>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const userId = req.user!.id;
    const documentId = req.params.id;

    await documentService.deleteDocument(
      userId,
      documentId,
    );

    res.status(204).send();
  } catch (error) {
    next(error);
  }
};