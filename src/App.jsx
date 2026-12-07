import { Routes, Route, Navigate } from "react-router-dom";
import { configured } from "./supabase.js";
import PollPage from "./pages/PollPage.jsx";
import ResultsPage from "./pages/ResultsPage.jsx";
import Banner from "./components/Banner.jsx";

export default function App() {
  if (!configured) {
    return (
      <>
        <Banner sub="Setup needed" />
        <main>
          <div className="card">
            <p>Open the <code>.env</code> file and paste your Supabase URL and anon key, then restart <code>npm run dev</code>.</p>
          </div>
        </main>
        <Footer />
      </>
    );
  }
  return (
    <>
      <Routes>
        <Route path="/" element={<PollPage />} />
        <Route path="/results" element={<ResultsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer />
    </>
  );
}

function Footer() {
  return <footer>© All rights reserved AICC</footer>;
}
