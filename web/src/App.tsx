import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AIChatModal } from './components/AIChatModal';
import { Bot } from 'lucide-react';

import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { BusinessesPage } from './pages/BusinessesPage';
import { BusinessDetailPage } from './pages/BusinessDetailPage';
import { InvestorsPage } from './pages/InvestorsPage';
import { ResourcesPage } from './pages/ResourcesPage';
import { JobsPage } from './pages/JobsPage';
import { MessagesPage } from './pages/MessagesPage';
import { DealRoomPage } from './pages/DealRoomPage';
import { AIAssistantPage } from './pages/AIAssistantPage';
import { VerificationPage } from './pages/VerificationPage';
import { AdminPage } from './pages/AdminPage';
import { SettingsPage } from './pages/SettingsPage';
import { AadhaarAuthPage } from './pages/AadhaarAuthPage';

export const App: React.FC = () => {
  const [isAiOpen, setIsAiOpen] = useState(false);

  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app-container">
          <Navbar />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/businesses" element={<BusinessesPage />} />
              <Route path="/businesses/:id" element={<BusinessDetailPage />} />
              <Route path="/investors" element={<InvestorsPage />} />
              <Route path="/resources" element={<ResourcesPage />} />
              <Route path="/jobs" element={<JobsPage />} />
              <Route path="/messages" element={<MessagesPage />} />
              <Route path="/deal-room/:id" element={<DealRoomPage />} />
              <Route path="/ai-assistant" element={<AIAssistantPage />} />
              <Route path="/verification" element={<VerificationPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/aadhaar-auth" element={<AadhaarAuthPage />} />
            </Routes>
          </main>
          <Footer />

          {/* AI Advisor Floating Action Button */}
          <button className="ai-fab" onClick={() => setIsAiOpen(true)} title="Open TieUP AI ASSISTANT">
            <Bot size={28} />
          </button>

          <AIChatModal isOpen={isAiOpen} onClose={() => setIsAiOpen(false)} />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
