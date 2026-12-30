import React from 'react';
import {
  MessageSquareText,
  FileCode2,
  Cpu,
  ShieldCheck,
  Database,
  Tags,
  AlertTriangle,
  Info,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { CardSkeleton } from '../components/LoadingSkeleton.jsx';

const PIPELINE_STEPS = [
  {
    step: 'STEP #1',
    title: 'SMS Input',
    subtitle: 'Raw message text submitted to FastAPI REST endpoint /predict.',
    icon: MessageSquareText,
  },
  {
    step: 'STEP #2',
    title: 'TF-IDF Vectorizer',
    subtitle: 'Converts unigrams & bigrams into sublinear weighted feature vectors.',
    icon: FileCode2,
  },
  {
    step: 'STEP #3',
    title: 'Complement NB',
    subtitle: 'Probabilistic classification tailored for imbalanced SMS text.',
    icon: Cpu,
  },
  {
    step: 'STEP #4',
    title: 'Spam / Ham Output',
    subtitle: 'Returns predicted label and estimator predict_proba() score.',
    icon: ShieldCheck,
  },
];

const CORE_SPECS = [
  {
    label: 'Model Algorithm',
    value: 'Complement Naive Bayes',
    detail: 'Linear probabilistic classifier optimized for imbalanced text classification.',
    icon: Cpu,
  },
  {
    label: 'Feature Extraction',
    value: 'TF-IDF Vectorizer',
    detail: 'Term Frequency–Inverse Document Frequency weighting across word n-grams.',
    icon: FileCode2,
  },
  {
    label: 'Training Dataset',
    value: 'UCI SMS Spam Collection',
    detail: 'Benchmark English SMS corpus labeled into ham and spam categories.',
    icon: Database,
  },
  {
    label: 'Classification Task',
    value: 'Binary (Spam / Ham)',
    detail: 'Separates unsolicited spam threats from legitimate personal SMS messages.',
    icon: Tags,
  },
];

export default function ModelInsightsPage() {
  const { modelInfo, modelInfoLoading, modelInfoError, apiStatus } = useApp();

  return (
    <div className="animate-fade-in-up space-y-7">
      <div>
        <span className="acid-tag">Architecture</span>
        <h2 className="font-editorial mt-2 text-4xl font-extrabold uppercase text-[#0A0A0A] sm:text-5xl">
          Model Insights
        </h2>
        <p className="mt-1.5 font-mono text-xs text-ink-secondary">
          Live parameters inspected directly from <span className="bg-[#0A0A0A] px-1.5 py-0.5 text-[#FAFF38]">spam_model.pkl</span>.
        </p>
      </div>

      {/* Pitch-Black Pipeline Section — echoes reference WORKSHOPS block */}
      <section className="saas-card-dark relative overflow-hidden p-6 sm:p-8 shadow-brutal">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4 border-b border-white/20 pb-5">
          <div>
            <h3 className="font-editorial text-4xl font-extrabold uppercase text-white sm:text-5xl">
              Prediction<br />Pipeline
            </h3>
            <p className="mt-2 font-mono text-[11px] uppercase tracking-wider text-white/65">
              SMS Input → Text Vectorization → Complement Naive Bayes → Spam / Ham
            </p>
          </div>
          <svg
            className="hidden h-20 w-36 text-white/75 sm:block"
            viewBox="0 0 180 100"
            fill="none"
            aria-hidden="true"
          >
            <ellipse
              cx="90"
              cy="50"
              rx="76"
              ry="28"
              transform="rotate(-12 90 50)"
              stroke="currentColor"
              strokeWidth="1.8"
            />
            <circle cx="90" cy="50" r="10" fill="#FAFF38" />
          </svg>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PIPELINE_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="space-y-3">
                <span className="acid-tag">{item.step}</span>
                <div className="flex items-center gap-2.5">
                  <Icon className="h-5 w-5 text-[#FAFF38]" />
                  <h4 className="font-editorial text-2xl font-extrabold uppercase text-white">
                    {item.title}
                  </h4>
                </div>
                <p className="font-mono text-[11px] leading-relaxed text-white/70">
                  {item.subtitle}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Core Specs */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {CORE_SPECS.map((spec) => {
          const Icon = spec.icon;
          return (
            <div key={spec.label} className="saas-card-interactive p-5">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center border-[1.5px] border-[#0A0A0A] bg-[#FAFF38] text-[#0A0A0A]">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                    {spec.label}
                  </span>
                  <p className="font-editorial mt-0.5 text-2xl font-extrabold uppercase text-[#0A0A0A]">
                    {spec.value}
                  </p>
                  <p className="mt-1 font-mono text-[11px] leading-relaxed text-ink-secondary">
                    {spec.detail}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Live Metadata */}
      {modelInfoLoading ? (
        <CardSkeleton rows={4} />
      ) : (
        <section className="saas-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-[1.5px] border-[#0A0A0A] pb-4">
            <div>
              <h3 className="font-editorial text-2xl font-extrabold uppercase text-[#0A0A0A]">
                Live Estimator Metadata
              </h3>
              <p className="font-mono text-[10px] uppercase tracking-wider text-ink-secondary">
                GET /model-info
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 border-[1.5px] border-[#0A0A0A] px-3 py-1 font-mono text-[10px] font-bold uppercase ${
                modelInfo
                  ? 'bg-[#0D9B5E] text-white'
                  : 'bg-[#F4F4F0] text-ink-secondary'
              }`}
            >
              {modelInfo && <CheckCircle2 className="h-3.5 w-3.5" />}
              {modelInfo ? 'Live Backend' : 'API Offline'}
            </span>
          </div>

          {modelInfo ? (
            <div className="mt-4 space-y-4">
              {modelInfo.version_warning && (
                <div className="flex items-start gap-2.5 border-[1.5px] border-[#0A0A0A] bg-[#FAFF38] p-3.5 text-xs text-[#0A0A0A]">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <div>
                    <p className="font-mono text-[11px] font-bold uppercase">
                      scikit-learn Version Compatibility Notice
                    </p>
                    <p className="mt-0.5 font-mono text-[11px]">{modelInfo.version_warning}</p>
                  </div>
                </div>
              )}

              <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <div className="border-[1.5px] border-[#0A0A0A] bg-[#FAF9F6] p-4">
                  <dt className="font-mono text-[10px] font-bold uppercase text-ink-muted">
                    Model File
                  </dt>
                  <dd className="mt-1 font-mono text-xs font-bold text-[#0A0A0A]">
                    {modelInfo.model_file || 'spam_model.pkl'}
                  </dd>
                </div>

                <div className="border-[1.5px] border-[#0A0A0A] bg-[#FAF9F6] p-4">
                  <dt className="font-mono text-[10px] font-bold uppercase text-ink-muted">
                    Runtime scikit-learn
                  </dt>
                  <dd className="mt-1 font-mono text-xs font-bold text-[#0A0A0A]">
                    {modelInfo.sklearn_runtime_version || '—'}
                  </dd>
                </div>

                <div className="border-[1.5px] border-[#0A0A0A] bg-[#FAF9F6] p-4">
                  <dt className="font-mono text-[10px] font-bold uppercase text-ink-muted">
                    Probability Support
                  </dt>
                  <dd className="mt-1 font-mono text-xs font-bold text-[#0A0A0A]">
                    {modelInfo.has_predict_proba ? 'predict_proba() enabled' : 'Unavailable'}
                  </dd>
                </div>

                {modelInfo.vectorizer && (
                  <>
                    <div className="border-[1.5px] border-[#0A0A0A] bg-[#0A0A0A] p-4 text-white">
                      <dt className="font-mono text-[10px] font-bold uppercase text-[#FAFF38]">
                        Vocabulary Size
                      </dt>
                      <dd className="font-editorial mt-1 text-3xl font-extrabold text-white">
                        {Number(modelInfo.vectorizer.vocabulary_size).toLocaleString()} FEATURES
                      </dd>
                    </div>

                    <div className="border-[1.5px] border-[#0A0A0A] bg-[#FAF9F6] p-4">
                      <dt className="font-mono text-[10px] font-bold uppercase text-ink-muted">
                        N-gram Range
                      </dt>
                      <dd className="mt-1 font-mono text-xs font-bold text-[#0A0A0A]">
                        ({modelInfo.vectorizer.ngram_range?.join(', ')})
                        {modelInfo.vectorizer.sublinear_tf ? ' • sublinear TF' : ''}
                      </dd>
                    </div>
                  </>
                )}

                {modelInfo.classifier && (
                  <>
                    <div className="border-[1.5px] border-[#0A0A0A] bg-[#FAF9F6] p-4">
                      <dt className="font-mono text-[10px] font-bold uppercase text-ink-muted">
                        Smoothing Alpha
                      </dt>
                      <dd className="mt-1 font-mono text-xs font-bold text-[#0A0A0A]">
                        {modelInfo.classifier.alpha}
                      </dd>
                    </div>

                    <div className="border-[1.5px] border-[#0A0A0A] bg-[#FAF9F6] p-4 sm:col-span-2 lg:col-span-3">
                      <dt className="font-mono text-[10px] font-bold uppercase text-ink-muted">
                        Fitted Training Sample Counts
                      </dt>
                      <dd className="mt-2 flex flex-wrap gap-2 font-mono text-xs">
                        {Object.entries(modelInfo.classifier.training_sample_counts || {}).map(
                          ([cls, count]) => (
                            <span
                              key={cls}
                              className={`border border-[#0A0A0A] px-3 py-1 font-bold uppercase ${
                                cls === 'spam'
                                  ? 'bg-[#E61E32] text-white'
                                  : 'bg-[#0D9B5E] text-white'
                              }`}
                            >
                              {cls}: {Number(count).toLocaleString()}
                            </span>
                          ),
                        )}
                        {modelInfo.classifier.total_training_samples != null && (
                          <span className="border border-[#0A0A0A] bg-[#FAFF38] px-3 py-1 font-bold uppercase text-[#0A0A0A]">
                            Total: {Number(modelInfo.classifier.total_training_samples).toLocaleString()}
                          </span>
                        )}
                      </dd>
                    </div>
                  </>
                )}
              </dl>
            </div>
          ) : (
            <div className="mt-4 border border-[#0A0A0A] bg-[#FAF9F6] p-4 font-mono text-xs text-ink-secondary">
              {apiStatus.state === 'offline'
                ? 'Start the FastAPI backend server to inspect live metadata from spam_model.pkl.'
                : modelInfoError || 'Live metadata is currently unavailable.'}
            </div>
          )}
        </section>
      )}

      {/* Transparency Notice */}
      <section className="saas-card p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center border-[1.5px] border-[#0A0A0A] bg-[#0A0A0A] text-[#FAFF38]">
            <Info className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-editorial text-xl font-extrabold uppercase text-[#0A0A0A]">
              Evaluation Metrics Transparency
            </h3>
            <p className="mt-1 font-mono text-[11px] leading-relaxed text-ink-secondary">
              Accuracy, precision, recall, and F1 scores are intentionally omitted because no
              evaluation artifact is stored alongside spam_model.pkl. SMS Shield never displays
              invented or hardcoded metrics.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
