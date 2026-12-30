import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldAlert, ShieldCheck, Lightbulb } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { MAX_MESSAGE_LENGTH } from '../config.js';
import { predictMessage } from '../services/api.js';
import MessageAnalyzer from '../components/MessageAnalyzer.jsx';
import PredictionResult from '../components/PredictionResult.jsx';
import { formatRelativeTime } from '../utils/analytics.js';

export default function AnalyzerPage() {
  const {
    analyzerDraft,
    setAnalyzerDraft,
    activeResult,
    setActiveResult,
    addScan,
    history,
    apiStatus,
    setApiStatus,
    refreshHealth,
  } = useApp();
  const { showToast } = useToast();

  const [validationError, setValidationError] = useState('');
  const [apiError, setApiError] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleChangeMessage = (value) => {
    setAnalyzerDraft(value);
    if (validationError) setValidationError('');
    if (apiError) setApiError('');
  };

  const handleClear = () => {
    setAnalyzerDraft('');
    setValidationError('');
    setApiError('');
    setActiveResult(null);
  };

  const handleAnalyze = async () => {
    const trimmed = analyzerDraft.trim();
    if (!trimmed) {
      setValidationError('Please paste or enter an SMS message before analyzing.');
      setApiError('');
      return;
    }
    if (trimmed.length > MAX_MESSAGE_LENGTH) {
      setValidationError(
        `Message exceeds the maximum allowed length of ${MAX_MESSAGE_LENGTH.toLocaleString()} characters.`,
      );
      return;
    }

    setValidationError('');
    setApiError('');
    setIsAnalyzing(true);

    try {
      const data = await predictMessage(analyzerDraft);
      const savedEntry = addScan({
        message: data.message,
        prediction: data.prediction,
        confidence: data.confidence,
        probabilities: data.probabilities,
      });
      setActiveResult(savedEntry);

      if (apiStatus.state !== 'online') {
        refreshHealth();
      }

      const isSpam = savedEntry.prediction === 'spam';
      showToast(
        typeof savedEntry.confidence === 'number'
          ? `Model probability: ${(savedEntry.confidence * 100).toFixed(2)}%`
          : 'Classification complete.',
        {
          type: isSpam ? 'warning' : 'success',
          title: isSpam ? 'SPAM detected' : 'Legitimate message (HAM)',
        },
      );
    } catch (err) {
      const msg = err.message || 'Unable to analyze message right now.';
      setApiError(msg);
      showToast(msg, { type: 'error', title: 'Analysis failed' });

      if (err.code === 'OFFLINE' || err.code === 'TIMEOUT') {
        setApiStatus((prev) => ({ ...prev, state: 'offline', error: msg }));
      } else if (err.code === 'MODEL_UNAVAILABLE') {
        setApiStatus((prev) => ({ ...prev, state: 'model_error', error: msg }));
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const recentThree = history.slice(0, 3);

  return (
    <div className="animate-fade-in-up space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="acid-tag">Real-Time Inference</span>
          <h2 className="font-editorial mt-2 text-4xl font-extrabold uppercase text-[#0A0A0A] sm:text-5xl">
            Message Analyzer
          </h2>
          <p className="mt-1.5 font-mono text-xs text-ink-secondary">
            Paste any SMS message to classify it live with your Complement Naive Bayes pipeline.
          </p>
        </div>
        <Link to="/insights" className="btn-secondary text-[11px]">
          <Lightbulb className="h-3.5 w-3.5" />
          How It Works
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <MessageAnalyzer
            message={analyzerDraft}
            onChangeMessage={handleChangeMessage}
            onAnalyze={handleAnalyze}
            onClear={handleClear}
            isAnalyzing={isAnalyzing}
            validationError={validationError}
            apiError={apiError}
            apiStatus={apiStatus}
            onRetryHealth={() => refreshHealth()}
          />
        </div>

        <div className="lg:col-span-5">
          <PredictionResult result={activeResult} isAnalyzing={isAnalyzing} />
        </div>
      </div>

      {recentThree.length > 0 && (
        <section className="saas-card p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-2 border-b border-line pb-3">
            <h3 className="font-editorial text-2xl font-extrabold uppercase text-[#0A0A0A]">
              Recently Analyzed
            </h3>
            <Link
              to="/history"
              className="inline-flex items-center gap-1 font-mono text-[11px] font-bold uppercase underline underline-offset-4 hover:bg-[#FAFF38]"
            >
              View Full History
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {recentThree.map((item) => {
              const isSpam = item.prediction === 'spam';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setAnalyzerDraft(item.message);
                    setActiveResult(item);
                    setValidationError('');
                    setApiError('');
                  }}
                  className="flex flex-col justify-between border-[1.5px] border-[#0A0A0A] bg-[#FAF9F6] p-3.5 text-left transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-white hover:shadow-brutalSm"
                >
                  <p className="line-clamp-2 font-mono text-xs font-medium text-[#0A0A0A]">
                    {item.message}
                  </p>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 border border-[#0A0A0A] px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                        isSpam
                          ? 'bg-[#E61E32] text-white'
                          : 'bg-[#0D9B5E] text-white'
                      }`}
                    >
                      {isSpam ? (
                        <ShieldAlert className="h-3 w-3" />
                      ) : (
                        <ShieldCheck className="h-3 w-3" />
                      )}
                      {isSpam ? 'SPAM' : 'HAM'}
                    </span>
                    <span className="font-mono text-[10px] text-ink-muted">
                      {formatRelativeTime(item.timestamp)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
