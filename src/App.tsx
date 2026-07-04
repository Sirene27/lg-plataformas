import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { DataProvider } from "@/contexts/DataContext";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import UsersPage from "./pages/UsersPage";
import DepartmentsPage from "./pages/DepartmentsPage";
import AccessesPage from "./pages/AccessesPage";
import HistoryPage from "./pages/HistoryPage";
import MyAccessesPage from "./pages/MyAccessesPage";
import PersonalLinksPage from "./pages/PersonalLinksPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const AppRoutes = () => {
  const { currentUser, isAdmin, isLeader } = useAuth();

  if (!currentUser) {
    return (
      <Routes>
        <Route path="*" element={<Login />} />
      </Routes>
    );
  }

  if (isAdmin) {
    return (
      <Routes>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/users" element={<UsersPage />} />
        <Route path="/departments" element={<DepartmentsPage />} />
        <Route path="/accesses" element={<AccessesPage />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="/personal-links" element={<PersonalLinksPage />} />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    );
  }

  if (isLeader) {
    return (
      <Routes>
        <Route path="/my-accesses" element={<MyAccessesPage />} />
        <Route path="/accesses" element={<AccessesPage />} />
        <Route path="/team" element={<UsersPage />} />
        <Route path="/departments" element={<DepartmentsPage />} />
        <Route path="/personal-links" element={<PersonalLinksPage />} />
        <Route path="/" element={<Navigate to="/my-accesses" replace />} />
        <Route path="*" element={<Navigate to="/my-accesses" replace />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route path="/my-accesses" element={<MyAccessesPage />} />
      <Route path="/personal-links" element={<PersonalLinksPage />} />
      <Route path="/" element={<Navigate to="/my-accesses" replace />} />
      <Route path="*" element={<Navigate to="/my-accesses" replace />} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="light" storageKey="lg-theme" enableSystem={false}>
      <TooltipProvider>
        <Toaster />
        <BrowserRouter>
          <AuthProvider>
            <DataProvider>
              <AppRoutes />
            </DataProvider>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
