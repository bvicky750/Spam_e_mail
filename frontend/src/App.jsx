import React, { useCallback, useEffect, useState } from 'react';
import Sidebar from './components/Sidebar.jsx';
import Header from './components/Header.jsx';
import StatsCards from './components/StatsCards.jsx';
import MessageAnalyzer from './components/MessageAnalyzer.jsx';
import PredictionResult from './components/PredictionResult.jsx';
import ScanHistoryTable from './components/ScanHistoryTable.jsx';
import AboutModel from './components/AboutModel.jsx';
import {
  HEALTH_POLL_INTERVAL_MS,
  MAX_MESSAGE_LENGTH,
} from './config.js';
import { checkHealth, fetchModelInfo, predictMessage } from './services/api.js';
import { useScanHistory } from './hooks/useScanHistory.js';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [apiStatus, setApiStatus] = useState({
    state: 'checking', // 'checking' | 'online' | 'model_error' | 'offline'
    modelFile: null,
    sklearnVersion: null,
    error: null,
    versionWarning: null,
  });
  const [isCheckingHealth, setIsCheckingHealth] = useState(true);
  const [modelInfo, setModelInfo] = useState(null);
  const [modelInfoError, setModelInfoError] = useState(null);

  const [message, setMessage] = useState('');
  const [validationError, setValidationError] = useState('');
  const [apiError, setApiError] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentResult, setCurrentResult] = useState(null);

  const { history, stats, addScan, removeScan, clearHistory } = useScanHistory();

  const refreshHealth = useCallback(async () => {
    setIsCheckingHealth(true);
    try {
      const health = await checkHealth();
      if (health.modelLoaded) {
        setApiStatus({
          state: 'online',
          modelFile: health.modelFile,
          sklearnVersion: health.sklearnVersion,
          error: null,
          versionWarning: health.versionWarning,
        });
      } else {
        setApiStatus({
          state: 'model_error',
          modelFile: health.modelFile,
          sklearnVersion: health.sklearnVersion,
          error: health.error,
          versionWarning: health.versionWarning,
        });
      }
    } catch (err) {
      setApiStatus({
        state: 'offline',
        modelFile: null,
        sklearnVersion: null,
        error: err.message,
        versionWarning: null,
      });
      setModelInfo(null);
    } finally {
      setIsCheckingHealth(false);
    }
  }, []);

  useEffect(() => {
    refreshHealth();
    const timer = window.setInterval(refreshHealth, HEALTH_POLL_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [refreshHealth]);

  useEffect(() => {
    if (apiStatus.state !== 'online') {
      return undefined;
    }
    let cancelled = false;
    fetchModelInfo()
      .then((info) => {
        if (!cancelled) {
          setModelInfo(info);
          setModelInfoError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setModelInfoError(err.message);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [apiStatus.state]);

  const handleMessageChange = (value) => {
    setMessage(value);
    if (validationError) setValidationError('');
    if (apiError) setApiError('');
  };

  const handleClear = () => {
    setMessage('');
    setValidationError('');
    setApiError('');
    setCurrentResult(null);
  };

  const handleAnalyze = async () => {
    const trimmed = message.trim();
    if (!trimmed) {
      setValidationError('Please enter or paste an SMS message before analyzing.');
      setApiError('');
      return;
    }
    if (trimmed.length > MAX_MESSAGE_LENGTH) {
      setValidationError(
        `Message exceeds the maximum length of ${MAX_MESSAGE_LENGTH.toLocaleString()} characters.`,
      );
      return;
    }

    setValidationError('');
    setApiError('');
    setIsAnalyzing(true);

    try {
      const data = await predictMessage(message);
      const savedEntry = addScan({
        message: data.message,
        prediction: data.prediction,
        confidence: data.confidence,
        probabilities: data.probabilities,
      });
      setCurrentResult(savedEntry);
      if (apiStatus.state !== 'online') {
        refreshHealth();
      }
    } catch (err) {
      setApiError(err.message || 'Unable to analyze message right now.');
      if (err.code === 'OFFLINE' || err.code === 'TIMEOUT') {
        setApiStatus((prev) => ({
          ...prev,
          state: 'offline',
          error: err.message,
        }));
      } else if (err.code === 'MODEL_UNAVAILABLE') {
        setApiStatus((prev) => ({
          ...prev,
          state: 'model_error',
          error: err.message,
        }));
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleInspectScan = (entry) => {
    setMessage(entry.message);
    setCurrentResult(entry);
    setValidationError('');
    setApiError('');
    setActiveTab('analyzer');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex min-h-screen bg-[#070b14] text-slate-100">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        historyCount={history.length}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col bg-cyber-grid">
        <Header
          apiStatus={apiStatus}
          isCheckingHealth={isCheckingHealth}
          onRetryHealth={refreshHealth}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          {activeTab === 'dashboard' && (
            <>
              <StatsCards stats={stats} />
              <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                <div className="xl:col-span-7">
                  <MessageAnalyzer
                    message={message}
                    onChangeMessage={handleMessageChange}
                    onAnalyze={handleAnalyze}
                    onClear={handleClear}
                    isAnalyzing={isAnalyzing}
                    validationError={validationError}
                    apiError={apiError}
                    apiStatus={apiStatus}
                    onRetryHealth={refreshHealth}
                  />
                </div>
                <div className="xl:col-span-5 flex flex-col">
                  <div className="flex-1">
                    <PredictionResult result={currentResult} isAnalyzing={isAnalyzing} />
                  </div>
                </div>
              </div>
              <ScanHistoryTable
                history={history}
                compact
                onClearHistory={clearHistory}
                onRemoveScan={removeScan}
                onInspectScan={handleInspectScan}
                onViewAll={() => setActiveTab('history')}
              />
            </>
          )}

          {activeTab === 'analyzer' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <MessageAnalyzer
                  message={message}
                  onChangeMessage={handleMessageChange}
                  onAnalyze={handleAnalyze}
                  onClear={handleClear}
                  isAnalyzing={isAnalyzing}
                  validationError={validationError}
                  apiError={apiError}
                  apiStatus={apiStatus}
                  onRetryHealth={refreshHealth}
                />
              </div>
              <div className="lg:col-span-5">
                <PredictionResult result={currentResult} isAnalyzing={isAnalyzing} />
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="space-y-6">
              <StatsCards stats={stats} />
              <ScanHistoryTable
                history={history}
                compact={false}
                onClearHistory={clearHistory}
                onRemoveScan={removeScan}
                onInspectScan={handleInspectScan}
              />
            </div>
          )}

          {activeTab === 'about' && (
            <AboutModel
              modelInfo={modelInfo}
              modelInfoError={modelInfoError}
              apiStatus={apiStatus}
            />
          )}
        </main>

        <footer className="border-t border-slate-800/70 bg-[#070b14]/80 px-4 py-4 text-center text-[11px] text-slate-500 sm:px-6 lg:px-8">
          SMS Shield &bull; Predictions generated locally by your trained scikit-learn pipeline
        </footer>
      </div>
    </div>
  );
}
