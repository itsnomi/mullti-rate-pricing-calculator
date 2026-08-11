import {
  describe,
  expect,
  it,
  vi,
  beforeEach,
} from "vitest";

import { Types } from "mongoose";

import { documentRepository } from "../../src/repositories/document.repository.js";
import { documentService } from "../../src/services/document.service.js";

vi.mock(
  "../../src/repositories/document.repository.js",
  () => ({
    documentRepository: {
      create: vi.fn(),
      findByIdForUser: vi.fn(),
      findAllForUser: vi.fn(),
      updateByIdForUser: vi.fn(),
      deleteByIdForUser: vi.fn(),
    },
  }),
);

describe("documentService.createDocument", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("calculates document totals before saving", async () => {
    const userId = new Types.ObjectId().toString();

    const input = {
      title: "August Invoice",
      customer: "Acme LLC",
      issueDate: new Date("2026-08-11"),

      lineItems: [
        {
          description: "Widget A",
          quantity: 2,
          unitPriceCents: 10000,
          discount: {
            type: "percent" as const,
            value: 10,
          },
          taxPercent: 5,
        },
      ],
    };

    vi.mocked(documentRepository.create).mockImplementation(
      async (data) => data as any,
    );

    const result =
      await documentService.createDocument(
        userId,
        input,
      );

    expect(
      documentRepository.create,
    ).toHaveBeenCalledWith(
      expect.objectContaining({
        subtotalCents: 20000,
        totalDiscountCents: 2000,
        totalTaxCents: 900,
        grandTotalCents: 18900,
      }),
    );

    expect(result.grandTotalCents).toBe(18900);
  });

  it("calculates the full sample document correctly", async () => {
  const userId = new Types.ObjectId().toString();

  const input = {
    title: "Sample Document",
    customer: "Test Customer",
    issueDate: new Date("2026-08-11"),

    lineItems: [
      {
        description: "Widget A",
        quantity: 2,
        unitPriceCents: 10000,
        discount: {
          type: "percent" as const,
          value: 10,
        },
        taxPercent: 5,
      },
      {
        description: "Widget B",
        quantity: 1,
        unitPriceCents: 5000,
        taxPercent: 5,
      },
      {
        description: "Service fee",
        quantity: 1,
        unitPriceCents: 20000,
        discount: {
          type: "fixed" as const,
          value: 2000,
        },
      },
    ],
  };

  vi.mocked(documentRepository.create).mockImplementation(
    async (data) => data as any,
  );

  const result = await documentService.createDocument(
    userId,
    input,
  );

  expect(documentRepository.create).toHaveBeenCalledWith(
    expect.objectContaining({
      subtotalCents: 45000,
      totalDiscountCents: 4000,
      totalTaxCents: 1150,
      grandTotalCents: 42150,
    }),
  );

  expect(result.grandTotalCents).toBe(42150);
});
});

describe("documentService.getDocumentById", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns a document that belongs to the user", async () => {
    const userId = new Types.ObjectId().toString();
    const documentId = new Types.ObjectId().toString();

    const mockDocument = {
      _id: documentId,
      userId,
      title: "August Invoice",
      customer: "Acme LLC",
      status: "draft",
      grandTotalCents: 18900,
    };

    vi.mocked(
      documentRepository.findByIdForUser,
    ).mockResolvedValue(mockDocument as any);

    const result =
      await documentService.getDocumentById(
        userId,
        documentId,
      );

    expect(
      documentRepository.findByIdForUser,
    ).toHaveBeenCalledWith(
      documentId,
      userId,
    );

    expect(result).toEqual(mockDocument);
  });

  it("throws when the document does not exist for the user", async () => {
    const userId = new Types.ObjectId().toString();
    const documentId = new Types.ObjectId().toString();

    vi.mocked(
      documentRepository.findByIdForUser,
    ).mockResolvedValue(null);

    await expect(
      documentService.getDocumentById(
        userId,
        documentId,
      ),
    ).rejects.toThrow("Document not found");

    expect(
      documentRepository.findByIdForUser,
    ).toHaveBeenCalledWith(
      documentId,
      userId,
    );
  });
});

describe("documentService.getDocumentsForUser", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns all documents belonging to the user", async () => {
    const userId = new Types.ObjectId().toString();

    const mockDocuments = [
      {
        _id: new Types.ObjectId().toString(),
        userId,
        title: "August Invoice",
        status: "draft",
        grandTotalCents: 18900,
      },
      {
        _id: new Types.ObjectId().toString(),
        userId,
        title: "July Invoice",
        status: "finalized",
        grandTotalCents: 42150,
      },
    ];

    vi.mocked(
      documentRepository.findAllForUser,
    ).mockResolvedValue(mockDocuments as any);

    const result =
      await documentService.getDocumentsForUser(
        userId,
      );

    expect(
      documentRepository.findAllForUser,
    ).toHaveBeenCalledWith(userId);

    expect(result).toEqual(mockDocuments);
  });
});


describe("documentService.updateDocument", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("updates a draft document and recalculates totals", async () => {
    const userId = new Types.ObjectId().toString();
    const documentId = new Types.ObjectId().toString();

    const existingDocument = {
      _id: documentId,
      userId,
      title: "Old Invoice",
      customer: "Old Customer",
      issueDate: new Date("2026-08-01"),
      status: "draft",
      lineItems: [],
      subtotalCents: 0,
      totalDiscountCents: 0,
      totalTaxCents: 0,
      grandTotalCents: 0,
    };

    vi.mocked(
      documentRepository.findByIdForUser,
    ).mockResolvedValue(existingDocument as any);

    vi.mocked(
      documentRepository.updateByIdForUser,
    ).mockImplementation(
      async (_documentId, _userId, data) =>
        ({
          ...existingDocument,
          ...data,
        }) as any,
    );

    const result =
      await documentService.updateDocument(
        userId,
        documentId,
        {
          title: "Updated Invoice",
          customer: "Acme LLC",
          issueDate: new Date("2026-08-11"),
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
        },
      );

    expect(
      documentRepository.updateByIdForUser,
    ).toHaveBeenCalledWith(
      documentId,
      userId,
      expect.objectContaining({
        title: "Updated Invoice",
        subtotalCents: 20000,
        totalDiscountCents: 2000,
        totalTaxCents: 900,
        grandTotalCents: 18900,
      }),
    );

    expect(result.grandTotalCents).toBe(18900);
  });

  it("rejects updates to a finalized document", async () => {
    const userId = new Types.ObjectId().toString();
    const documentId = new Types.ObjectId().toString();

    vi.mocked(
      documentRepository.findByIdForUser,
    ).mockResolvedValue({
      _id: documentId,
      userId,
      status: "finalized",
    } as any);

    await expect(
      documentService.updateDocument(
        userId,
        documentId,
        {
          title: "Should Fail",
          customer: "Acme LLC",
          issueDate: new Date("2026-08-11"),
          lineItems: [],
        },
      ),
    ).rejects.toThrow(
      "Finalized documents cannot be edited",
    );

    expect(
      documentRepository.updateByIdForUser,
    ).not.toHaveBeenCalled();
  });
});


describe("documentService.finalizeDocument", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("finalizes a draft document", async () => {
    const userId = new Types.ObjectId().toString();
    const documentId = new Types.ObjectId().toString();

    const existingDocument = {
      _id: documentId,
      userId,
      status: "draft",
    };

    vi.mocked(
      documentRepository.findByIdForUser,
    ).mockResolvedValue(existingDocument as any);

    vi.mocked(
      documentRepository.updateByIdForUser,
    ).mockImplementation(
      async (_documentId, _userId, data) =>
        ({
          ...existingDocument,
          ...data,
        }) as any,
    );

    const result =
      await documentService.finalizeDocument(
        userId,
        documentId,
      );

    expect(
      documentRepository.updateByIdForUser,
    ).toHaveBeenCalledWith(
      documentId,
      userId,
      expect.objectContaining({
        status: "finalized",
        finalizedAt: expect.any(Date),
      }),
    );

    expect(result.status).toBe("finalized");
    expect(result.finalizedAt).toBeInstanceOf(Date);
  });

  it("throws when the document does not exist", async () => {
    const userId = new Types.ObjectId().toString();
    const documentId = new Types.ObjectId().toString();

    vi.mocked(
      documentRepository.findByIdForUser,
    ).mockResolvedValue(null);

    await expect(
      documentService.finalizeDocument(
        userId,
        documentId,
      ),
    ).rejects.toThrow("Document not found");

    expect(
      documentRepository.updateByIdForUser,
    ).not.toHaveBeenCalled();
  });

  it("rejects finalizing an already finalized document", async () => {
    const userId = new Types.ObjectId().toString();
    const documentId = new Types.ObjectId().toString();

    vi.mocked(
      documentRepository.findByIdForUser,
    ).mockResolvedValue({
      _id: documentId,
      userId,
      status: "finalized",
    } as any);

    await expect(
      documentService.finalizeDocument(
        userId,
        documentId,
      ),
    ).rejects.toThrow(
      "Document is already finalized",
    );

    expect(
      documentRepository.updateByIdForUser,
    ).not.toHaveBeenCalled();
  });
});


describe("documentService.deleteDocument", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("deletes a draft document", async () => {
    const userId = new Types.ObjectId().toString();
    const documentId = new Types.ObjectId().toString();

    const existingDocument = {
      _id: documentId,
      userId,
      status: "draft",
    };

    vi.mocked(
      documentRepository.findByIdForUser,
    ).mockResolvedValue(existingDocument as any);

    vi.mocked(
      documentRepository.deleteByIdForUser,
    ).mockResolvedValue(existingDocument as any);

    const result =
      await documentService.deleteDocument(
        userId,
        documentId,
      );

    expect(
      documentRepository.deleteByIdForUser,
    ).toHaveBeenCalledWith(
      documentId,
      userId,
    );

    expect(result).toEqual(existingDocument);
  });

  it("throws when the document does not exist", async () => {
    const userId = new Types.ObjectId().toString();
    const documentId = new Types.ObjectId().toString();

    vi.mocked(
      documentRepository.findByIdForUser,
    ).mockResolvedValue(null);

    await expect(
      documentService.deleteDocument(
        userId,
        documentId,
      ),
    ).rejects.toThrow("Document not found");

    expect(
      documentRepository.deleteByIdForUser,
    ).not.toHaveBeenCalled();
  });

  it("rejects deleting a finalized document", async () => {
    const userId = new Types.ObjectId().toString();
    const documentId = new Types.ObjectId().toString();

    vi.mocked(
      documentRepository.findByIdForUser,
    ).mockResolvedValue({
      _id: documentId,
      userId,
      status: "finalized",
    } as any);

    await expect(
      documentService.deleteDocument(
        userId,
        documentId,
      ),
    ).rejects.toThrow(
      "Finalized documents cannot be deleted",
    );

    expect(
      documentRepository.deleteByIdForUser,
    ).not.toHaveBeenCalled();
  });
});