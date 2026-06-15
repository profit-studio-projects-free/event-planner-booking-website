import { Routes, Route, Navigate } from "react-router-dom";
import PublicSite from "./pages/public/PublicSite";
import AdminGate from "./pages/admin/AdminGate";
import SupabaseSetupBanner from "./components/SupabaseSetupBanner";

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<PublicSite />} />
        <Route path="/admin/*" element={<AdminGate />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <SupabaseSetupBanner />
    </>
  );
}
