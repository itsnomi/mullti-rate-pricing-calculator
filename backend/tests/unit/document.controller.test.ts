import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import type {
  NextFunction,
  Request,
  Response,
} from "express";

import {
  createDocument,
  deleteDocument,
  finalizeDocument,
  getDocumentById,
  getDocuments,
  updateDocument,
} from "../../src/controllers/document.controller.js";

import { documentService } from "../../src/services/document.service.js";

vi.mock(
  "../../src/services/document.service.js",
  () => ({
    documentService: {
      createDocument: vi.fn(),
      getDocumentById: vi.fn(),
      getDocumentsForUser: vi.fn(),
      updateDocument: vi.fn(),
      finalizeDocument: vi.fn(),
      deleteDocument: vi.fn(),
    },
  }),
);

const createMockResponse = () => {
  const res = {} as Response;

  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  res.send = vi.fn().mockReturnValue(res);

  return res;
};

describe("createDocument controller", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 201 when a document is created", async () => {
    const req = {
      user: {
        id: "user-123",
        email: "test@example.com",
      },
      body: {
        title: "August Invoice",
        customer: "Acme LLC",
        issueDate: new Date("2026-08-11"),
        lineItems: [],
      },
    } as Request;

    const res = createMockResponse();

    const next = vi.fn() as NextFunction;

    const mockDocument = {
      _id: "document-123",
      title: "August Invoice",
      grandTotalCents: 0,
    };

    vi.mocked(
      documentService.createDocument,
    ).mockResolvedValue(mockDocument as any);

    await createDocument(req, res, next);

    expect(
      documentService.createDocument,
    ).toHaveBeenCalledWith(
      "user-123",
      req.body,
    );

    expect(res.status).toHaveBeenCalledWith(201);

    expect(res.json).toHaveBeenCalledWith({
      success: true,
      data: mockDocument,
    });

    expect(next).not.toHaveBeenCalled();
  });
});

describe("createDocument controller", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 201 when a document is created", async () => {
    const req = {
      user: {
        id: "user-123",
        email: "test@example.com",
      },
      body: {
        title: "August Invoice",
        customer: "Acme LLC",
        issueDate: new Date("2026-08-11"),
        lineItems: [],
      },
    } as Request;

    const res = createMockResponse();

    const next = vi.fn() as NextFunction;

    const mockDocument = {
      _id: "document-123",
      title: "August Invoice",
      grandTotalCents: 0,
    };

    vi.mocked(
      documentService.createDocument,
    ).mockResolvedValue(mockDocument as any);

    await createDocument(req, res, next);

    expect(
      documentService.createDocument,
    ).toHaveBeenCalledWith(
      "user-123",
      req.body,
    );

    expect(res.status).toHaveBeenCalledWith(201);

    expect(res.json).toHaveBeenCalledWith({
      success: true,
      data: mockDocument,
    });

    expect(next).not.toHaveBeenCalled();
  });
});

describe("getDocuments controller", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 200 with the user's documents", async () => {
    const req = {
      user: {
        id: "user-123",
        email: "test@example.com",
      },
    } as Request;

    const res = createMockResponse();

    const next = vi.fn() as NextFunction;

    const mockDocuments = [
      {
        _id: "document-1",
        title: "Invoice 1",
      },
      {
        _id: "document-2",
        title: "Invoice 2",
      },
    ];

    vi.mocked(
      documentService.getDocumentsForUser,
    ).mockResolvedValue(mockDocuments as any);

    await getDocuments(req, res, next);

    expect(
      documentService.getDocumentsForUser,
    ).toHaveBeenCalledWith("user-123");

    expect(res.status).toHaveBeenCalledWith(200);

    expect(res.json).toHaveBeenCalledWith({
      success: true,
      data: mockDocuments,
    });
  });
});

describe("getDocumentById controller", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 200 with the document", async () => {
    const req = {
      user: {
        id: "user-123",
        email: "test@example.com",
      },
      params: {
        id: "document-123",
      },
    } as unknown as Request<{ id: string }>;

    const res = createMockResponse();

    const next = vi.fn() as NextFunction;

    const mockDocument = {
      _id: "document-123",
      title: "August Invoice",
    };

    vi.mocked(
      documentService.getDocumentById,
    ).mockResolvedValue(mockDocument as any);

    await getDocumentById(req, res, next);

    expect(
      documentService.getDocumentById,
    ).toHaveBeenCalledWith(
      "user-123",
      "document-123",
    );

    expect(res.status).toHaveBeenCalledWith(200);

    expect(res.json).toHaveBeenCalledWith({
      success: true,
      data: mockDocument,
    });
  });
});

describe("updateDocument controller", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 200 when a document is updated", async () => {
    const req = {
      user: {
        id: "user-123",
        email: "test@example.com",
      },
      params: {
        id: "document-123",
      },
      body: {
        title: "Updated Invoice",
        customer: "Acme LLC",
        issueDate: new Date("2026-08-11"),
        lineItems: [],
      },
    } as unknown as Request<{ id: string }>;

    const res = createMockResponse();

    const next = vi.fn() as NextFunction;

    const mockDocument = {
      _id: "document-123",
      title: "Updated Invoice",
    };

    vi.mocked(
      documentService.updateDocument,
    ).mockResolvedValue(mockDocument as any);

    await updateDocument(req, res, next);

    expect(
      documentService.updateDocument,
    ).toHaveBeenCalledWith(
      "user-123",
      "document-123",
      req.body,
    );

    expect(res.status).toHaveBeenCalledWith(200);

    expect(res.json).toHaveBeenCalledWith({
      success: true,
      data: mockDocument,
    });
  });
});

describe("finalizeDocument controller", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 200 when a document is finalized", async () => {
    const req = {
      user: {
        id: "user-123",
        email: "test@example.com",
      },
      params: {
        id: "document-123",
      },
    } as unknown as Request<{ id: string }>;

    const res = createMockResponse();

    const next = vi.fn() as NextFunction;

    const mockDocument = {
      _id: "document-123",
      status: "finalized",
    };

    vi.mocked(
      documentService.finalizeDocument,
    ).mockResolvedValue(mockDocument as any);

    await finalizeDocument(req, res, next);

    expect(
      documentService.finalizeDocument,
    ).toHaveBeenCalledWith(
      "user-123",
      "document-123",
    );

    expect(res.status).toHaveBeenCalledWith(200);

    expect(res.json).toHaveBeenCalledWith({
      success: true,
      data: mockDocument,
    });
  });
});

describe("deleteDocument controller", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 204 when a document is deleted", async () => {
    const req = {
      user: {
        id: "user-123",
        email: "test@example.com",
      },
      params: {
        id: "document-123",
      },
    } as unknown as Request<{ id: string }>;

    const res = createMockResponse();

    const next = vi.fn() as NextFunction;

    vi.mocked(
      documentService.deleteDocument,
    ).mockResolvedValue({} as any);

    await deleteDocument(req, res, next);

    expect(
      documentService.deleteDocument,
    ).toHaveBeenCalledWith(
      "user-123",
      "document-123",
    );

    expect(res.status).toHaveBeenCalledWith(204);
    expect(res.send).toHaveBeenCalled();
  });
});

describe("document controller error handling", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("passes service errors to next", async () => {
    const req = {
      user: {
        id: "user-123",
        email: "test@example.com",
      },
      params: {
        id: "document-123",
      },
    } as unknown as Request<{ id: string }>;

    const res = createMockResponse();

    const next = vi.fn() as NextFunction;

    const error = new Error("Document not found");

    vi.mocked(
      documentService.getDocumentById,
    ).mockRejectedValue(error);

    await getDocumentById(req, res, next);

    expect(next).toHaveBeenCalledWith(error);

    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });
});