import {
  BarChart3,
  FileText,
  LogOut,
} from "lucide-react";

import {
  Link,
  Outlet,
  useLocation,
} from "react-router-dom";

import {
  Button,
  buttonVariants,
} from "@/components/ui/button";

import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

const AppLayout = () => {
  const location = useLocation();
  const { user, logout } = useAuth();

  const isDocuments =
    location.pathname.startsWith("/documents");

  const isReports =
    location.pathname.startsWith("/reports");

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="border-b bg-background">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-8">
            <Link
              to="/documents"
              className="flex items-center gap-2 font-semibold"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <FileText className="h-5 w-5" />
              </div>

              <span>CrossVal Pricing</span>
            </Link>

            <nav className="flex items-center gap-2">
              <Link
                to="/documents"
                className={cn(
                  buttonVariants({
                    variant: isDocuments
                      ? "secondary"
                      : "ghost",
                  }),
                )}
              >
                Documents
              </Link>

              <Link
                to="/reports"
                className={cn(
                  buttonVariants({
                    variant: isReports
                      ? "secondary"
                      : "ghost",
                  }),
                )}
              >
                <BarChart3 className="mr-2 h-4 w-4" />
                Reports
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">
              {user?.email}
            </span>

            <Button
              variant="outline"
              size="sm"
              onClick={logout}
            >
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
};

export default AppLayout;