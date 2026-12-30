import React, { useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import AppSidebar from './components/AppSidebar.jsx';
import TopNavbar from './components/TopNavbar.jsx';
import OverviewPage from './pages/OverviewPage.jsx';
import AnalyzerPage from './pages/AnalyzerPage.jsx';
import AnalyticsPage from './pages/AnalyticsPage.jsx';
import HistoryPage from './pages/HistoryPage.jsx';
import ModelInsightsPage from './pages/ModelInsightsPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';

function AppShell() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-white text-[#0A0A0A]">
      <AppSidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopNavbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Routes>
            <Route path="/" element={<OverviewPage />} />
            <Route path="/analyzer" element={<AnalyzerPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/insights" element={<ModelInsightsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <footer className="border-t-[2px] border-[#0A0A0A] bg-[#0A0A0A] px-4 py-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-white/75">
            <span>
              <span className="text-[#FAFF38]">SMS/SHIELD</span> &bull; LOCAL ML THREAT CLASSIFIER
            </span>
            <span>TF-IDF + COMPLEMENT NAIVE BAYES</span>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </ToastProvider>
  );
}
