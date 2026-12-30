import React from 'react';
import {
  Cpu,
  Database,
  FileCode2,
  Tags,
  AlertTriangle,
  ShieldAlert,
  Info,
} from 'lucide-react';

export default function AboutModel({ modelInfo, modelInfoError, apiStatus }) {
  const coreSpecs = [
    {
      label: 'Algorithm',
      value: 'Complement Naive Bayes',
      detail: 'Probabilistic linear classifier suited for imbalanced text classification.',
      icon: Cpu,
      iconClass: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/25',
    },
    {
      label: 'Feature Extraction',
      value: 'TF-IDF',
      detail: 'Term Frequency–Inverse Document Frequency text vectorization.',
      icon: FileCode2,
      iconClass: 'text-violet-400 bg-violet-500/10 border-violet-500/25',
    },
    {
      label: 'Dataset',
      value: 'UCI SMS Spam Collection',
      detail: 'Public benchmark corpus of labeled English SMS messages.',
      icon: Database,
      iconClass: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25',
    },
    {
      label: 'Classification',
      value: 'Spam / Ham',
      detail: 'Binary classification separating unsolicited spam from legitimate messages.',
      icon: Tags,
      iconClass: 'text-amber-400 bg-amber-500/10 border-amber-500/25',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Core Specs */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {coreSpecs.map((spec) => {
          const Icon = spec.icon;
          return (
            <div
              key={spec.label}
              className="rounded-xl border border-slate-800/90 bg-[#0f172a] p-5"
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${spec.iconClass}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-400">{spec.label}</p>
                  <p className="mt-0.5 text-base font-semibold text-slate-100">
                    {spec.value}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    {spec.detail}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Live Inspected Pipeline Metadata */}
      <section className="rounded-xl border border-slate-800/90 bg-[#0f172a] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">
              Loaded Pipeline Inspection
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Parameters read directly from the active <code className="font-mono text-cyan-400/90">spam_model.pkl</code> file via <code className="font-mono">/model-info</code>
            </p>
          </div>
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
              modelInfo
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                : 'border-slate-700 bg-slate-800 text-slate-400'
            }`}
          >
            {modelInfo ? 'Live Metadata' : 'API Not Connected'}
          </span>
        </div>

        {modelInfo ? (
          <div className="mt-4 space-y-4">
            {modelInfo.version_warning && (
              <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <div>
                  <p className="font-medium text-amber-100">Version Compatibility Notice</p>
                  <p className="mt-0.5 text-amber-200/85">{modelInfo.version_warning}</p>
                </div>
              </div>
            )}

            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3.5">
                <dt className="text-[11px] uppercase tracking-wider text-slate-500">
                  Model File
                </dt>
                <dd className="mt-1 font-mono text-xs text-slate-200">
                  {modelInfo.model_file || 'spam_model.pkl'}
                </dd>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3.5">
                <dt className="text-[11px] uppercase tracking-wider text-slate-500">
                  Runtime scikit-learn
                </dt>
                <dd className="mt-1 font-mono text-xs text-slate-200">
                  {modelInfo.sklearn_runtime_version || '—'}
                </dd>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3.5">
                <dt className="text-[11px] uppercase tracking-wider text-slate-500">
                  Probability Support
                </dt>
                <dd className="mt-1 font-mono text-xs text-slate-200">
                  {modelInfo.has_predict_proba ? 'predict_proba() enabled' : 'Unavailable'}
                </dd>
              </div>

              {modelInfo.vectorizer && (
                <>
                  <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3.5">
                    <dt className="text-[11px] uppercase tracking-wider text-slate-500">
                      TF-IDF Vocabulary
                    </dt>
                    <dd className="mt-1 font-mono text-xs text-cyan-300">
                      {Number(modelInfo.vectorizer.vocabulary_size).toLocaleString()} features
                    </dd>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3.5">
                    <dt className="text-[11px] uppercase tracking-wider text-slate-500">
                      N-gram Range
                    </dt>
                    <dd className="mt-1 font-mono text-xs text-slate-200">
                      ({modelInfo.vectorizer.ngram_range?.join(', ')})
                      {modelInfo.vectorizer.sublinear_tf ? ' • sublinear TF' : ''}
                    </dd>
                  </div>
                </>
              )}

              {modelInfo.classifier && (
                <>
                  <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3.5">
                    <dt className="text-[11px] uppercase tracking-wider text-slate-500">
                      Smoothing Alpha
                    </dt>
                    <dd className="mt-1 font-mono text-xs text-slate-200">
                      {modelInfo.classifier.alpha}
                    </dd>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3.5 sm:col-span-2 lg:col-span-3">
                    <dt className="text-[11px] uppercase tracking-wider text-slate-500">
                      Class Counts Stored in Estimator
                    </dt>
                    <dd className="mt-1.5 flex flex-wrap gap-2 font-mono text-xs text-slate-200">
                      {Object.entries(modelInfo.classifier.training_sample_counts || {}).map(
                        ([cls, count]) => (
                          <span
                            key={cls}
                            className="rounded border border-slate-800 bg-slate-900 px-2.5 py-1"
                          >
                            {cls.toUpperCase()}: {Number(count).toLocaleString()}
                          </span>
                        ),
                      )}
                      {modelInfo.classifier.total_training_samples != null && (
                        <span className="rounded border border-violet-500/25 bg-violet-500/10 px-2.5 py-1 text-violet-200">
                          Total Fitted: {Number(modelInfo.classifier.total_training_samples).toLocaleString()}
                        </span>
                      )}
                    </dd>
                  </div>
                </>
              )}
            </dl>
          </div>
        ) : (
          <div className="mt-4 rounded-lg border border-slate-800 bg-[#0b1120] p-4 text-xs text-slate-400">
            {apiStatus.state === 'offline'
              ? 'Backend API is offline. Start the FastAPI server to inspect live metadata from spam_model.pkl.'
              : modelInfoError || 'Live pipeline metadata is not currently available.'}
          </div>
        )}
      </section>

      {/* Transparency & Limitations */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-800/90 bg-[#0f172a] p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
            <Info className="h-4 w-4 text-cyan-400" />
            No Fabricated Metrics
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            Accuracy, precision, recall, and F1 scores are intentionally omitted because no
            evaluation report is embedded in <code className="font-mono text-slate-300">spam_model.pkl</code>.
            Every probability shown in the analyzer comes directly from the estimator&apos;s{' '}
            <code className="font-mono text-slate-300">predict_proba()</code> method.
          </p>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-[#0f172a] p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
            <ShieldAlert className="h-4 w-4 text-amber-400" />
            Model Limitations
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            SMS spam patterns evolve continuously. Sophisticated phishing messages, short
            non-English texts, or unusual legitimate alerts may be misclassified. Treat
            classifications as an assistive signal rather than a definitive security verdict.
          </p>
        </div>
      </section>
    </div>
  );
}
