import "./global.css";

import { Toaster } from "@/components/ui/toaster";
import { createRoot } from "react-dom/client";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { MainLayout } from "@/components/MainLayout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import NotFound from "./pages/NotFound";
import CategoryPage from "./pages/master-data/Category";
import SubCategoryPage from "./pages/master-data/SubCategory";
import UnitPage from "./pages/master-data/Unit";
import VendorPage from "./pages/master-data/Vendor";
import RMManagementPage from "./pages/RMManagement";
import RecipePage from "./pages/Recipe";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* Protected Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <Dashboard />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          {/* Master Data Routes */}
          <Route
            path="/master-data/category"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <CategoryPage />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/master-data/subcategory"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <SubCategoryPage />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/master-data/unit"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <UnitPage />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/master-data/vendor"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <VendorPage />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          {/* RM Management Route */}
          <Route
            path="/rm-management"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <RMManagementPage />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          {/* Recipe Route */}
          <Route
            path="/recipe"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <RecipePage />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          {/* 404 Route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

createRoot(document.getElementById("root")!).render(<App />);
