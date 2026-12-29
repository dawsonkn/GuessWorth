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
    <div className="mx-auto flex min-h-screen max-w-[1440px] flex-col gap-5 p-4 pb-24 sm:p-6 sm:pb-24 md:pb-6 lg:flex-row lg:gap-8 lg:p-10">
      <Navbar />
      <main className="min-w-0 flex-1">
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/daily" element={<Daily />} />
            <Route path="/unlimited" element={<Unlimited />} />
            <Route path="/stats" element={<Statistics />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<p className="py-20 text-center font-display text-lg">Page not found</p>} />
          </Routes>
        </Suspense>
      </main>
    </div>
  );
}
