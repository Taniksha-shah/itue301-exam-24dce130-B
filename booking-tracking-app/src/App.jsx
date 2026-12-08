import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import NavBar from "./components/NavBar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import BookParcelPage from "./pages/BookParcelPage.jsx";
import MyParcelsPage from "./pages/MyParcelsPage.jsx";

// Lazy-loaded: Vite emits this as a separate chunk (evidence needed in Task 2)
const AgentPanel = lazy(() => import("./pages/AgentPanel.jsx"));

export default function App() {
  return (
    <>
      <NavBar />
      <main className="container">
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route
            path="/book"
            element={
              <ProtectedRoute>
                <BookParcelPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-parcels"
            element={
              <ProtectedRoute>
                <MyParcelsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/agent"
            element={
              <ProtectedRoute requiredRole="agent">
                <Suspense fallback={<p>Loading agent tools…</p>}>
                  <AgentPanel />
                </Suspense>
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
    </>
  );
}
