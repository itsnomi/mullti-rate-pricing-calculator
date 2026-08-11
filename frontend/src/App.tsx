import {
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import AppLayout from "@/components/AppLayout";
import ProtectedRoute from "@/components/ProtectedRoute";

import DocumentsPage from "@/pages/DocumentsPage";
import DocumentEditorPage from "@/pages/DocumentEditorPage";
import LoginPage from "@/pages/LoginPage";
import ReportPage from "@/pages/ReportPage";
import SignupPage from "@/pages/SignupPage";

const App = () => {
  return (
    <Routes>
      <Route
        path="/login"
        element={<LoginPage />}
      />

      <Route
        path="/signup"
        element={<SignupPage />}
      />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route
            path="/documents"
            element={<DocumentsPage />}
          />

          <Route
            path="/documents/new"
            element={
              <DocumentEditorPage />
            }
          />

          <Route
            path="/documents/:id"
            element={
              <DocumentEditorPage />
            }
          />

          <Route
            path="/documents/:id/edit"
            element={
              <DocumentEditorPage />
            }
          />

          <Route
            path="/reports"
            element={<ReportPage />}
          />
        </Route>
      </Route>

      <Route
        path="/"
        element={
          <Navigate
            to="/documents"
            replace
          />
        }
      />

      <Route
        path="*"
        element={
          <Navigate
            to="/documents"
            replace
          />
        }
      />
    </Routes>
  );
};

export default App;