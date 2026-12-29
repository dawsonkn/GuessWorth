import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import Daily from "./pages/Daily";
import Home from "./pages/Home";
import Statistics from "./pages/Statistics";
import Unlimited from "./pages/Unlimited";

// Admin is split into its own chunk so regular players never download it.
const Admin = lazy(() => import("./pages/Admin"));

// Testing panel: only exists in `npm run dev` builds, and only when opened on localhost.
const isLocalhost = ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);
const DevTools = import.meta.env.DEV && isLocalhost ? lazy(() => import("./components/DevTools")) : null;

export default function App() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-[1600px] flex-col gap-4 p-3 sm:p-5 lg:gap-5 lg:px-8 lg:py-5">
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
      {DevTools && (
        <Suspense fallback={null}>
          <DevTools />
        </Suspense>
      )}
    </div>
  );
}
