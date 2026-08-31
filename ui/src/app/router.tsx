import { createBrowserRouter, Navigate } from "react-router-dom";
import { AppShell } from "../components/layout/AppShell";
import { ChatPage } from "../features/chat/ChatPage";
import { AdminPage } from "../features/admin/AdminPage";
import { MetricsPage } from "../features/metrics/MetricsPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppShell />,
    children: [
      { index: true, element: <Navigate to="/chat" replace /> },
      { path: "chat", element: <ChatPage /> },
      { path: "admin", element: <AdminPage /> },
      { path: "metrics", element: <MetricsPage /> },
    ],
  },
]);
