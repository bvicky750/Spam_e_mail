import React from 'react';
import {
  Target,
  Crosshair,
  ShieldAlert,
  Award,
  Database,
  Activity,
  MessageSquareText,
  SlidersHorizontal,
  FileCode2,
  Cpu,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Scale,
  Ban,
  Settings2,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { MODEL_EVALUATION } from '../data/modelEvaluation.js';
import { CardSkeleton } from '../components/LoadingSkeleton.jsx';
import ConfusionMatrixCard from '../components/insights/ConfusionMatrixCard.jsx';
import DatasetDistributionCard from '../components/insights/DatasetDistributionCard.jsx';
import ClassificationCharts from '../components/insights/ClassificationCharts.jsx';
import ClassificationReportTable from '../components/insights/ClassificationReportTable.jsx';

const PIPELINE_STEPS = [
  {
    step: 'STEP 01',
    title: 'SMS Input',
    detail: 'Raw message text submitted via POST /predict.',
    icon: MessageSquareText,
  },
  {
    step: 'STEP 02',
    title: 'Text Preprocessing',
    detail: 'Lowercasing & word token regex extraction inside TfidfVectorizer.',
    icon: SlidersHorizontal,
  },
  {
    step: 'STEP 03',
    title: 'TF-IDF Vectorization',
    detail: 'Weights unigrams & bigrams using sublinear term frequency.',
    icon: FileCode2,
  },
  {
    step: 'STEP 04',
    title: 'Complement NB',
    detail: 'Scores complement class likelihoods to handle imbalance (α = 0.1).',
    icon: Cpu,
  },
  {
    step: 'STEP 05',
    title: 'Spam / Ham Output',
    detail: 'Returns predicted label and estimator predict_proba() score.',
    icon: ShieldCheck,
  },
];

export default function ModelInsightsPage() {
  const { modelInfo, modelInfoLoading, modelInfoError, apiStatus, stats } = useApp();
  const evalData = MODEL_EVALUATION;
  const { spamMetrics, dataset } = evalData;

  const overviewCards = [
    {
      title: 'Model Accuracy',
      value: evalData.accuracy !== null ? `${(evalData.accuracy * 100).toFixed(1)}%` : 'N/A',
      badge: 'Not Stored',
      explanation: 'Overall accuracy is unavailable; spam precision is not overall accuracy.',
      icon: Target,
      accent: 'bg-[#F4F4F0] text-[#0A0A0A]',
      valueColor: 'text-ink-muted',
    },
    {
      title: 'Spam Precision',
      value: `${(spamMetrics.precision * 100).toFixed(1)}%`,
      badge: '0.97 Test Split',
      explanation: 'Share of messages flagged as spam that were genuinely spam.',
      icon: Crosshair,
      accent: 'bg-[#0D9B5E] text-white',
      valueColor: 'text-[#086D42]',
    },
    {
      title: 'Spam Recall',
      value: `${(spamMetrics.recall * 100).toFixed(1)}%`,
      badge: '0.93 Test Split',
      explanation: 'Share of actual spam messages successfully caught by the model.',
      icon: ShieldAlert,
      accent: 'bg-[#E61E32] text-white',
      valueColor: 'text-[#B31222]',
    },
    {
      title: 'Spam F1-Score',
      value: spamMetrics.f1.toFixed(4),
      badge: 'Selection Metric',
      explanation: 'Harmonic mean of spam precision (0.97) and spam recall (0.93).',
      icon: Award,
      accent: 'bg-[#FAFF38] text-[#0A0A0A]',
      valueColor: 'text-[#0A0A0A]',
    },
    {
      title: 'Dataset Samples',
      value: dataset.total.toLocaleString(),
      badge: 'UCI Corpus',
      explanation: `${dataset.ham.toLocaleString()} ham (86.6%) and ${dataset.spam.toLocaleString()} spam (13.4%).`,
      icon: Database,
      accent: 'bg-[#0A0A0A] text-[#FAFF38]',
      valueColor: 'text-[#0A0A0A]',
    },
    {
      title: 'Session Spam Rate',
      value: stats.total > 0 ? `${stats.spamRate.toFixed(1)}%` : '0.0%',
      badge: stats.total > 0 ? `${stats.spam}/${stats.total} Live` : 'Live Scans',
      explanation:
        stats.total > 0
          ? 'Actual spam share across your scanned messages in this browser.'
          : 'Updates live as you classify SMS messages in the Analyzer.',
      icon: Activity,
      accent: 'bg-[#FAFF38] text-[#0A0A0A]',
      valueColor: 'text-[#0A0A0A]',
    },
  ];

  // Build technical configuration strictly from verified live /model-info + confirmed training notes
  const liveVectorizer = modelInfo?.vectorizer || null;
  const liveClassifier = modelInfo?.classifier || null;

  const configRows = [
    {
      label: 'Algorithm',
      value: modelInfo?.algorithm || 'Complement Naive Bayes',
      source: modelInfo ? 'LIVE .PKL' : 'VERIFIED',
    },
    {
      label: 'Feature Extraction',
      value: liveVectorizer ? liveVectorizer.type : 'TF-IDF Vectorizer',
      source: liveVectorizer ? 'LIVE .PKL' : 'VERIFIED',
    },
    {
      label: 'N-grams',
      value: liveVectorizer
        ? `(${liveVectorizer.ngram_range.join(', ')}) — Unigrams & Bigrams`
        : '(1, 2) — Unigrams & Bigrams',
      source: liveVectorizer ? 'LIVE .PKL' : 'VERIFIED',
    },
    {
      label: 'Sublinear TF',
      value: liveVectorizer
        ? liveVectorizer.sublinear_tf
          ? 'Enabled (True)'
          : 'Disabled (False)'
        : 'Enabled (True)',
      source: liveVectorizer ? 'LIVE .PKL' : 'VERIFIED',
    },
    {
      label: 'Smoothing Alpha',
      value: liveClassifier ? String(liveClassifier.alpha) : '0.1',
      source: liveClassifier ? 'LIVE .PKL' : 'VERIFIED',
    },
    {
      label: 'Vocabulary Size',
      value: liveVectorizer
        ? `${Number(liveVectorizer.vocabulary_size).toLocaleString()} features`
        : 'Connect API to inspect',
      source: liveVectorizer ? 'LIVE .PKL' : 'API OFFLINE',
    },
    {
      label: 'Dataset',
      value: dataset.name,
      source: 'REPORTED',
    },
    {
      label: 'Evaluation Split',
      value: evalData.evaluationMethod,
      source: 'REPORTED',
    },
    {
      label: 'Random State',
      value: String(evalData.randomState),
      source: 'REPORTED',
    },
    {
      label: 'Model Artifact',
      value: modelInfo?.model_file || evalData.modelFile,
      source: modelInfo ? 'LIVE .PKL' : 'VERIFIED',
    },
    {
      label: 'Fitted Training Samples',
      value: liveClassifier
        ? `${liveClassifier.total_training_samples.toLocaleString()} (${liveClassifier.training_sample_counts?.ham?.toLocaleString() ?? '—'} ham, ${liveClassifier.training_sample_counts?.spam?.toLocaleString() ?? '—'} spam)`
        : `${dataset.trainTotalFallback.toLocaleString()} (${dataset.trainHamFallback.toLocaleString()} ham, ${dataset.trainSpamFallback.toLocaleString()} spam)`,
      source: liveClassifier ? 'LIVE .PKL' : 'VERIFIED',
    },
    {
      label: 'Runtime scikit-learn',
      value: modelInfo?.sklearn_runtime_version || 'API offline',
      source: modelInfo ? 'LIVE .PKL' : 'API OFFLINE',
    },
  ];

  return (
    <div className="animate-fade-in-up space-y-8">
      {/* Page Hero Header */}
      <section className="hero-noise-bg relative overflow-hidden border-[2px] border-[#0A0A0A] p-6 text-white shadow-brutal sm:p-8">
        <svg
          className="pointer-events-none absolute -right-16 -top-12 h-56 w-80 text-white/35"
          viewBox="0 0 360 220"
          fill="none"
          aria-hidden="true"
        >
          <ellipse
            cx="180"
            cy="110"
            rx="160"
            ry="48"
            transform="rotate(-14 180 110)"
            stroke="currentColor"
            strokeWidth="2"
          />
          <circle cx="290" cy="70" r="8" fill="#FAFF38" />
        </svg>

        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <span className="acid-tag">
              <Sparkles className="h-3 w-3" />
              ML Model Performance Dashboard
            </span>
            <h2 className="font-editorial mt-3 text-4xl font-extrabold uppercase text-white sm:text-5xl">
              Model Insights &amp; Evaluation
            </h2>
            <p className="mt-2 font-mono text-xs leading-relaxed text-white/80">
              Selected model:{' '}
              <strong className="text-[#FAFF38]">{evalData.selectedAlgorithm}</strong> +{' '}
              <strong className="text-white">TF-IDF</strong> trained on the{' '}
              <strong className="text-white">{dataset.name}</strong> (5,572 messages).
              Verified spam test-split F1-score: <strong className="text-[#FAFF38]">0.9488</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 border-[1.5px] px-3 py-1.5 font-mono text-[10px] font-bold uppercase ${
                apiStatus.state === 'online'
                  ? 'border-[#FAFF38] bg-[#FAFF38] text-[#0A0A0A]'
                  : 'border-white/40 bg-white/10 text-white'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {apiStatus.state === 'online' ? 'Live .pkl Connected' : 'API Disconnected'}
            </span>
          </div>
        </div>
      </section>

      {/* Section 1: 6-Card Model Performance Overview */}
      <section aria-label="Model performance overview" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <span className="acid-tag">Section 01</span>
            <h3 className="font-editorial mt-1.5 text-3xl font-extrabold uppercase text-[#0A0A0A] sm:text-4xl">
              Model Performance Overview
            </h3>
          </div>
          <p className="max-w-md font-mono text-[10px] text-ink-secondary lg:text-right">
            Spam-class evaluation metrics from the verified stratified test split.
            Unavailable metrics are marked <strong>N/A</strong> rather than fabricated.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {overviewCards.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.title} className="saas-card-interactive p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-bold uppercase text-ink-secondary">
                        {card.title}
                      </span>
                      <span className="border border-[#0A0A0A] bg-[#FAF9F6] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-[#0A0A0A]">
                        {card.badge}
                      </span>
                    </div>
                    <p
                      className={`font-editorial mt-2 text-4xl font-extrabold tracking-tight tabular-nums sm:text-[42px] ${card.valueColor}`}
                    >
                      {card.value}
                    </p>
                  </div>
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center border-[1.5px] border-[#0A0A0A] ${card.accent}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <p className="mt-3 border-t border-line pt-2.5 font-mono text-[11px] leading-relaxed text-ink-secondary">
                  {card.explanation}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 2: Confusion Matrix + Section 4A: Dataset Distribution Donut */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <ConfusionMatrixCard matrix={evalData.confusionMatrix} />
        </div>
        <div className="xl:col-span-5">
          <DatasetDistributionCard dataset={dataset} />
        </div>
      </div>

      {/* Section 3 & 4B: Classification Performance Charts & Precision vs Recall */}
      <ClassificationCharts spamMetrics={spamMetrics} />

      {/* Section 4C & 4D: Model Performance Summary + Classification Report Table */}
      <ClassificationReportTable evaluation={evalData} />

      {/* Section 5: Inside Our ML Model (Pitch-Black Editorial Band) */}
      <section className="saas-card-dark relative overflow-hidden p-6 shadow-brutal sm:p-8">
        <div className="mb-7 flex flex-wrap items-start justify-between gap-4 border-b border-white/20 pb-5">
          <div>
            <span className="acid-tag">Section 05</span>
            <h3 className="font-editorial mt-2 text-4xl font-extrabold uppercase text-white sm:text-5xl">
              Inside Our ML Model
            </h3>
            <p className="mt-2 font-mono text-xs text-white/75">
              SMS Input → Text Preprocessing → TF-IDF Vectorization → Complement Naive Bayes → Spam / Ham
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
              ry="26"
              transform="rotate(-12 90 50)"
              stroke="currentColor"
              strokeWidth="1.8"
            />
            <circle cx="90" cy="50" r="10" fill="#FAFF38" />
          </svg>
        </div>

        {/* 5-Step Pipeline */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {PIPELINE_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="flex flex-col border border-white/20 bg-white/5 p-4 transition-colors hover:border-[#FAFF38] hover:bg-white/10"
              >
                <span className="acid-tag self-start">{item.step}</span>
                <div className="mt-3 flex items-center gap-2">
                  <Icon className="h-4 w-4 shrink-0 text-[#FAFF38]" />
                  <h4 className="font-editorial text-xl font-extrabold uppercase text-white">
                    {item.title}
                  </h4>
                </div>
                <p className="mt-1.5 font-mono text-[11px] leading-relaxed text-white/75">
                  {item.detail}
                </p>
              </div>
            );
          })}
        </div>

        {/* Technical Explanations Grid */}
        <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="border border-white/20 bg-[#141414] p-4">
            <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#FAFF38]">
              Why TF-IDF?
            </p>
            <p className="mt-2 font-mono text-[11px] leading-relaxed text-white/80">
              Highlights distinctive spam phrases (&ldquo;claim prize&rdquo;, &ldquo;urgent&rdquo;)
              while down-weighting common filler words (&ldquo;the&rdquo;, &ldquo;is&rdquo;).
              Adding bigrams (1, 2) captures two-word triggers and sublinear TF prevents long
              repetitive texts from dominating weights.
            </p>
          </div>

          <div className="border border-white/20 bg-[#141414] p-4">
            <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#FAFF38]">
              How Complement NB Works
            </p>
            <p className="mt-2 font-mono text-[11px] leading-relaxed text-white/80">
              Unlike standard Naive Bayes, Complement Naive Bayes estimates parameters using
              statistics from the <em>complement</em> of each class (all documents not in that
              class), reducing bias toward the majority Ham class on imbalanced SMS data.
            </p>
          </div>

          <div className="border border-white/20 bg-[#141414] p-4">
            <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#E61E32] flex items-center gap-1.5">
              <Ban className="h-3.5 w-3.5" />
              Why Not Linear Regression?
            </p>
            <p className="mt-2 font-mono text-[11px] leading-relaxed text-white/80">
              Linear Regression predicts continuous unbounded numbers rather than discrete
              class labels or probabilities. Spam detection is a binary classification task,
              making probabilistic/linear classifiers far more appropriate.
            </p>
          </div>
        </div>

        {/* Model Selection Comparison */}
        <div className="mt-6 border border-white/20 bg-[#141414] p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase text-white">
              <Scale className="h-4 w-4 text-[#FAFF38]" />
              Models Compared During Selection
            </span>
            <span className="acid-tag">Selected on Spam F1-Score</span>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {evalData.comparedAlgorithms.map((algo) => (
              <div
                key={algo.name}
                className={`border p-3.5 ${
                  algo.selected
                    ? 'border-[#FAFF38] bg-[#FAFF38] text-[#0A0A0A]'
                    : 'border-white/20 bg-white/5 text-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-editorial text-xl font-extrabold uppercase">
                    {algo.name}
                  </span>
                  {algo.selected && (
                    <span className="bg-[#0A0A0A] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-[#FAFF38]">
                      Selected
                    </span>
                  )}
                </div>
                <p
                  className={`mt-1.5 font-mono text-[10px] leading-relaxed ${
                    algo.selected ? 'text-[#0A0A0A]/85' : 'text-white/70'
                  }`}
                >
                  {algo.note}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 6: Dataset Information */}
      <section className="saas-card-acid border-[2px] p-6 sm:p-7">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="inline-block bg-[#0A0A0A] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#FAFF38]">
              Section 06
            </span>
            <h3 className="font-editorial mt-2 text-4xl font-extrabold uppercase text-[#0A0A0A]">
              Dataset Overview
            </h3>
            <p className="mt-2 font-mono text-xs font-medium leading-relaxed text-[#0A0A0A]/85">
              Trained and evaluated on the public <strong>{dataset.name}</strong> corpus
              containing labeled English SMS messages.
            </p>
          </div>

          <div className="border-[2px] border-[#0A0A0A] bg-white p-5 shadow-brutal lg:col-span-7">
            <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div>
                <dt className="font-mono text-[10px] font-bold uppercase text-ink-muted">
                  Total Messages
                </dt>
                <dd className="font-editorial text-3xl font-extrabold text-[#0A0A0A] tabular-nums">
                  {dataset.total.toLocaleString()}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] font-bold uppercase text-[#086D42]">
                  Legitimate (Ham)
                </dt>
                <dd className="font-editorial text-3xl font-extrabold text-[#086D42] tabular-nums">
                  {dataset.ham.toLocaleString()}
                </dd>
                <p className="font-mono text-[10px] text-ink-secondary">
                  ~{dataset.hamPct.toFixed(1)}% of corpus
                </p>
              </div>
              <div>
                <dt className="font-mono text-[10px] font-bold uppercase text-[#B31222]">
                  Spam Messages
                </dt>
                <dd className="font-editorial text-3xl font-extrabold text-[#B31222] tabular-nums">
                  {dataset.spam.toLocaleString()}
                </dd>
                <p className="font-mono text-[10px] text-ink-secondary">
                  ~{dataset.spamPct.toFixed(1)}% of corpus
                </p>
              </div>
            </dl>

            {/* Proportional class imbalance bar */}
            <div className="mt-4">
              <div className="flex h-3.5 w-full overflow-hidden border-[1.5px] border-[#0A0A0A]">
                <div
                  className="bg-[#0D9B5E]"
                  style={{ width: `${dataset.hamPct}%` }}
                />
                <div
                  className="border-l-[1.5px] border-[#0A0A0A] bg-[#E61E32]"
                  style={{ width: `${dataset.spamPct}%` }}
                />
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-ink-secondary">
                <span>
                  Fitted Train Split: <strong className="text-[#0A0A0A]">{dataset.trainTotalFallback.toLocaleString()}</strong> (80%)
                </span>
                <span>
                  Derived Held-Out Test: <strong className="text-[#0A0A0A]">{dataset.testTotalDerived.toLocaleString()}</strong> (20%)
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 7: Technical Model Configuration */}
      {modelInfoLoading ? (
        <CardSkeleton rows={4} />
      ) : (
        <section className="saas-card p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b-[1.5px] border-[#0A0A0A] pb-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center border-[1.5px] border-[#0A0A0A] bg-[#0A0A0A] text-[#FAFF38]">
                <Settings2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-editorial text-2xl font-extrabold uppercase text-[#0A0A0A] sm:text-3xl">
                  Model Configuration
                </h3>
                <p className="mt-0.5 font-mono text-[11px] text-ink-secondary">
                  Verified parameters from <code className="font-bold text-[#0A0A0A]">GET /model-info</code> and confirmed training spec
                </p>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 border-[1.5px] border-[#0A0A0A] px-2.5 py-1 font-mono text-[10px] font-bold uppercase ${
                modelInfo
                  ? 'bg-[#0D9B5E] text-white'
                  : 'bg-[#F4F4F0] text-ink-secondary'
              }`}
            >
              {modelInfo && <CheckCircle2 className="h-3.5 w-3.5" />}
              {modelInfo ? 'Live Backend Synced' : 'API Offline'}
            </span>
          </div>

          {modelInfo?.version_warning && (
            <div className="mb-4 flex items-start gap-2.5 border-[1.5px] border-[#0A0A0A] bg-[#FAFF38] p-3.5 text-xs text-[#0A0A0A]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-mono text-[11px] font-bold uppercase">
                  scikit-learn Version Compatibility Notice
                </p>
                <p className="mt-0.5 font-mono text-[11px]">{modelInfo.version_warning}</p>
              </div>
            </div>
          )}

          {!modelInfo && modelInfoError && (
            <div className="mb-4 border border-[#0A0A0A] bg-[#FAF9F6] px-3.5 py-2.5 font-mono text-[11px] text-ink-secondary">
              Live metadata unavailable: {modelInfoError}
            </div>
          )}

          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {configRows.map((cfg) => (
              <div
                key={cfg.label}
                className="flex flex-col justify-between border-[1.5px] border-[#0A0A0A] bg-[#FAF9F6] p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <dt className="font-mono text-[10px] font-bold uppercase text-ink-muted">
                    {cfg.label}
                  </dt>
                  <span
                    className={`px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase ${
                      cfg.source === 'LIVE .PKL'
                        ? 'bg-[#0D9B5E] text-white'
                        : cfg.source === 'REPORTED'
                          ? 'bg-[#FAFF38] text-[#0A0A0A]'
                          : cfg.source === 'API OFFLINE'
                            ? 'bg-[#E61E32] text-white'
                            : 'bg-[#0A0A0A] text-white'
                    }`}
                  >
                    {cfg.source}
                  </span>
                </div>
                <dd className="mt-1.5 font-mono text-xs font-bold text-[#0A0A0A]">
                  {cfg.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  );
}
