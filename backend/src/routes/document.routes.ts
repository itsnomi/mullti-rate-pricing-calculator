import { Router } from "express";

import {
  createDocument,
  deleteDocument,
  finalizeDocument,
  getDocumentById,
  getDocuments,
  updateDocument,
} from "../controllers/document.controller.js";

import { validateRequest } from "../middlewares/validate.middleware.js";
import { authenticate } from "../middlewares/auth.middleware.js";

import {
  createDocumentSchema,
  updateDocumentSchema,
} from "../validators/document.validator.js";

interface DocumentParams {
  id: string;
}

const router = Router();
router.use(authenticate);

router.post(
  "/",
  validateRequest(createDocumentSchema),
  createDocument,
);

router.get(
  "/",
  getDocuments,
);

router.get<DocumentParams>(
  "/:id",
  getDocumentById,
);

router.put<DocumentParams>(
  "/:id",
  validateRequest(updateDocumentSchema),
  updateDocument,
);

router.post<DocumentParams>(
  "/:id/finalize",
  finalizeDocument,
);

router.delete<DocumentParams>(
  "/:id",
  deleteDocument,
);

export default router;