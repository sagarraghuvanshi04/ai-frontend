import { BrowserRouter, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import AuditPage from "./pages/AuditPage";
import ResultsPage from "./pages/ResultsPage";
import PublicReportPage from "./pages/PublicReportPage";
import "./index.css";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/audit" element={<AuditPage />} />
        <Route path="/results/:publicId" element={<ResultsPage />} />
        <Route path="/report/:publicId" element={<PublicReportPage />} />
      </Routes>
    </BrowserRouter>
  );
}
