import React, { useEffect } from "react";
import {
  createBrowserRouter,
  RouterProvider,
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ReportRescue from "./pages/ReportRescue";
import RescuesList from "./pages/RescuesList";
import RescueDetail from "./pages/RescueDetail";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import Donate from "./pages/Donate";
import Dashboard from "./pages/Dashboard";
import VolunteerDashboard from "./pages/VolunteerDashboard";
import NgoDashboard from "./pages/NgoDashboard";
import NgoLayout from "./components/layout/NgoLayout";
import VolunteerManagement from "./pages/VolunteerManagement";
import DonationHistory from "./pages/DonationHistory";
import Reports from "./pages/Reports";
import Profile from "./pages/Profile";

import { Toaster } from "./components/ui/sonner";
import { ToastProvider } from "./components/ui/toast-provider";

const Layout = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <div className="App flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <Toaster position="top-center" />
    </div>
  );
};

const ProtectedRoute = ({ children }) => {
  const user = localStorage.getItem("resq_user");
  return user ? children : <Navigate to="/login" replace />;
};

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: "/", element: <Landing /> },
      { path: "/login", element: <Login /> },
      { path: "/register", element: <Register /> },
      { path: "/signup", element: <Register /> },
      { path: "/forgot-password", element: <ForgotPasswordPage /> },
      { path: "/reset-password/:token", element: <ResetPasswordPage /> },
      { path: "/donate", element: <Donate /> },
      { path: "/dashboard/ngo", element: (
          <ProtectedRoute>
            <NgoLayout>
              <NgoDashboard />
            </NgoLayout>
          </ProtectedRoute>
        )
      },
      { path: "/dashboard/volunteer", element: (
          <ProtectedRoute>
            <VolunteerDashboard />
          </ProtectedRoute>
        )
      },
      { path: "/ngo/dashboard", element: (
          <ProtectedRoute>
            <NgoLayout>
              <NgoDashboard />
            </NgoLayout>
          </ProtectedRoute>
        )
      },
      { path: "/ngo/volunteers", element: (
          <ProtectedRoute>
            <VolunteerManagement />
          </ProtectedRoute>
        )
      },
      { path: "/ngo/donations", element: (
          <ProtectedRoute>
            <DonationHistory />
          </ProtectedRoute>
        )
      },
      { path: "/ngo/reports", element: (
          <ProtectedRoute>
            <Reports />
          </ProtectedRoute>
        )
      },
      { path: "/volunteer/dashboard", element: (
          <ProtectedRoute>
            <VolunteerDashboard />
          </ProtectedRoute>
        )
      },

      {
        path: "/report",
        element: (
          <ProtectedRoute>
            <ReportRescue />
          </ProtectedRoute>
        ),
      },
      {
        path: "/report-rescue",
        element: (
          <ProtectedRoute>
            <ReportRescue />
          </ProtectedRoute>
        ),
      },

      {
        path: "/profile",
        element: (
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        ),
      },
      { path: "/rescues", element: <RescuesList /> },
      { path: "/rescues/:id", element: <RescueDetail /> },

      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);

export default function App() {
  return (
    <ToastProvider>
      <RouterProvider router={router} />
    </ToastProvider>
  );
}
