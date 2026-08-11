import { useEffect, useState } from "react";
import {
  FileText,
  MoreHorizontal,
  Plus,
} from "lucide-react";
import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  deleteDocument,
  finalizeDocument,
  getDocuments,
} from "@/api/documents.api";

import type { Document } from "@/types";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import { Skeleton } from "@/components/ui/skeleton";

const formatMoney = (
  cents: number,
): string => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
};

const formatDate = (
  value: string,
): string => {
  return new Date(value).toLocaleDateString(
    "en-US",
    {
      year: "numeric",
      month: "short",
      day: "numeric",
    },
  );
};

const DocumentsPage = () => {
  const navigate = useNavigate();

  const [documents, setDocuments] =
    useState<Document[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [
    finalizingDocumentId,
    setFinalizingDocumentId,
  ] = useState<string | null>(null);

  const [
    documentToDelete,
    setDocumentToDelete,
  ] = useState<Document | null>(null);

  const [
    deleting,
    setDeleting,
  ] = useState(false);

  const loadDocuments = async () => {
    try {
      setLoading(true);
      setError("");

      const result =
        await getDocuments();

      setDocuments(result);
    } catch (error) {
      console.error(error);

      setError(
        "Unable to load documents. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadDocuments();
  }, []);

  const handleFinalize = async (
    document: Document,
  ) => {
    try {
      setError("");
      setFinalizingDocumentId(
        document._id,
      );

      await finalizeDocument(
        document._id,
      );

      await loadDocuments();
    } catch (error) {
      console.error(error);

      setError(
        "Unable to finalize the document.",
      );
    } finally {
      setFinalizingDocumentId(null);
    }
  };

  const handleDelete = async () => {
    if (!documentToDelete) {
      return;
    }

    try {
      setDeleting(true);
      setError("");

      await deleteDocument(
        documentToDelete._id,
      );

      setDocumentToDelete(null);

      await loadDocuments();
    } catch (error) {
      console.error(error);

      setError(
        "Unable to delete the document.",
      );
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-80" />
          </div>

          <Skeleton className="h-10 w-36" />
        </div>

        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-4 w-28" />
          </CardHeader>

          <CardContent>
            <div className="space-y-3">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">
              Documents
            </h1>

            <p className="mt-1 text-sm text-muted-foreground">
              Create and manage your pricing
              documents.
            </p>
          </div>

          <Button
            onClick={() =>
              navigate("/documents/new")
            }
          >
            <Plus className="mr-2 h-4 w-4" />
            New Document
          </Button>
        </div>

        {error && (
          <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>
                Total documents
              </CardDescription>

              <CardTitle className="text-3xl">
                {documents.length}
              </CardTitle>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>
                Drafts
              </CardDescription>

              <CardTitle className="text-3xl">
                {
                  documents.filter(
                    (document) =>
                      document.status ===
                      "draft",
                  ).length
                }
              </CardTitle>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>
                Finalized
              </CardDescription>

              <CardTitle className="text-3xl">
                {
                  documents.filter(
                    (document) =>
                      document.status ===
                      "finalized",
                  ).length
                }
              </CardTitle>
            </CardHeader>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>
              Your documents
            </CardTitle>

            <CardDescription>
              {documents.length === 0
                ? "No documents created yet."
                : `${documents.length} document${
                    documents.length === 1
                      ? ""
                      : "s"
                  } in your workspace.`}
            </CardDescription>
          </CardHeader>

          <CardContent>
            {documents.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
                  <FileText className="h-6 w-6 text-muted-foreground" />
                </div>

                <h3 className="mt-4 text-lg font-medium">
                  No documents yet
                </h3>

                <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                  Create your first pricing
                  document and start adding line
                  items, discounts, and taxes.
                </p>

                <Button
                  className="mt-6"
                  onClick={() =>
                    navigate(
                      "/documents/new",
                    )
                  }
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Create Document
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>
                        Title
                      </TableHead>

                      <TableHead>
                        Customer
                      </TableHead>

                      <TableHead>
                        Issue Date
                      </TableHead>

                      <TableHead>
                        Status
                      </TableHead>

                      <TableHead className="text-right">
                        Total
                      </TableHead>

                      <TableHead className="w-14" />
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {documents.map(
                      (document) => (
                        <TableRow
                          key={document._id}
                        >
                          <TableCell>
                            <div>
                              <Link
                                to={`/documents/${document._id}`}
                                className="font-medium hover:underline"
                              >
                                {
                                  document.title
                                }
                              </Link>

                              <p className="mt-0.5 text-xs text-muted-foreground">
                                {
                                  document
                                    .lineItems
                                    .length
                                }{" "}
                                line item
                                {document
                                  .lineItems
                                  .length === 1
                                  ? ""
                                  : "s"}
                              </p>
                            </div>
                          </TableCell>

                          <TableCell>
                            {
                              document.customer
                            }
                          </TableCell>

                          <TableCell>
                            {formatDate(
                              document.issueDate,
                            )}
                          </TableCell>

                          <TableCell>
                            <Badge
                              variant={
                                document.status ===
                                "finalized"
                                  ? "default"
                                  : "secondary"
                              }
                            >
                              {
                                document.status
                              }
                            </Badge>
                          </TableCell>

                          <TableCell className="text-right font-medium">
                            {formatMoney(
                              document.grandTotalCents,
                            )}
                          </TableCell>

                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger
                                render={
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                  />
                                }
                              >
                                <MoreHorizontal className="h-4 w-4" />
                              </DropdownMenuTrigger>

                              <DropdownMenuContent
                                align="end"
                              >
                                <DropdownMenuItem
                                  onClick={() =>
                                    navigate(
                                      `/documents/${document._id}`,
                                    )
                                  }
                                >
                                  View
                                </DropdownMenuItem>

                                {document.status ===
                                  "draft" && (
                                  <>
                                    <DropdownMenuItem
                                      onClick={() =>
                                        navigate(
                                          `/documents/${document._id}/edit`,
                                        )
                                      }
                                    >
                                      Edit
                                    </DropdownMenuItem>

                                    <DropdownMenuItem
                                      disabled={
                                        finalizingDocumentId ===
                                        document._id
                                      }
                                      onClick={() =>
                                        void handleFinalize(
                                          document,
                                        )
                                      }
                                    >
                                      {finalizingDocumentId ===
                                      document._id
                                        ? "Finalizing..."
                                        : "Finalize"}
                                    </DropdownMenuItem>

                                    <DropdownMenuItem
                                      className="text-destructive"
                                      onClick={() =>
                                        setDocumentToDelete(
                                          document,
                                        )
                                      }
                                    >
                                      Delete
                                    </DropdownMenuItem>
                                  </>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ),
                    )}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <AlertDialog
        open={Boolean(documentToDelete)}
        onOpenChange={(open) => {
          if (!open && !deleting) {
            setDocumentToDelete(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete document?
            </AlertDialogTitle>

            <AlertDialogDescription>
              {documentToDelete
                ? `"${documentToDelete.title}" will be permanently deleted. This action cannot be undone.`
                : "This document will be permanently deleted."}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={deleting}
            >
              Cancel
            </AlertDialogCancel>

            <AlertDialogAction
              disabled={deleting}
              onClick={() =>
                void handleDelete()
              }
            >
              {deleting
                ? "Deleting..."
                : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default DocumentsPage;