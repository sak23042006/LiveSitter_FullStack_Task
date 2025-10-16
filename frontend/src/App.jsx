
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import './index.css'
import VideoApp from "./components/VideoApp";
import LandingPage from "./components/LandingPage";

export default function App() {
  return (
    <Router>
      <Routes>
        {/* Landing page at root */}
        <Route path="/" element={<LandingPage />} />
        
        {/* Video app at /app */}
        <Route path="/app" element={<VideoApp />} />
        
        {/* Redirect any other routes to landing page */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
