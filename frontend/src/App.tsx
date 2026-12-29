import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import Daily from "./pages/Daily";
import Home from "./pages/Home";
import Statistics from "./pages/Statistics";
import Unlimited from "./pages/Unlimited";

// Admin is split into its own chunk so regular players never download it.
const Admin = lazy(() => import("./pages/Admin"));

export default function App() {
  return (
    <div className="min-h-screen pb-16">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 pt-6">
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/daily" element={<Daily />} />
            <Route path="/unlimited" element={<Unlimited />} />
            <Route path="/stats" element={<Statistics />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<p className="py-20 text-center font-display text-2xl font-bold">Page not found</p>} />
          </Routes>
        </Suspense>
      </main>
    </div>
  );
}
