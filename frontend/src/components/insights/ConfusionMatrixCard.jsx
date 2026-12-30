import React, { useState } from 'react';
import { Grid3x3, AlertCircle, CheckCircle2, XCircle, Info } from 'lucide-react';

const MATRIX_CELLS = [
  {
    key: 'tn',
    shortLabel: 'TN',
    title: 'True Negative',
    actual: 'HAM',
    predicted: 'HAM',
    isCorrect: true,
    explanation:
      'A legitimate SMS correctly classified as HAM. Keeps normal messages flowing smoothly without false alarms.',
  },
  {
    key: 'fp',
    shortLabel: 'FP',
    title: 'False Positive',
    actual: 'HAM',
    predicted: 'SPAM',
    isCorrect: false,
    explanation:
      'A legitimate SMS wrongly flagged as SPAM. High precision minimizes these annoying false alarms.',
  },
  {
    key: 'fn',
    shortLabel: 'FN',
    title: 'False Negative',
    actual: 'SPAM',
    predicted: 'HAM',
    isCorrect: false,
    explanation:
      'A spam SMS that slipped through as HAM. High recall minimizes these missed threats.',
  },
  {
    key: 'tp',
    shortLabel: 'TP',
    title: 'True Positive',
    actual: 'SPAM',
    predicted: 'SPAM',
    isCorrect: true,
    explanation:
      'A spam SMS correctly flagged as SPAM. Directly protects users from phishing and unwanted texts.',
  },
];

export default function ConfusionMatrixCard({ matrix = null }) {
  const [hoveredKey, setHoveredKey] = useState(null);
  const activeCell = MATRIX_CELLS.find((c) => c.key === hoveredKey) || null;
  const hasMatrix =
    matrix &&
    typeof matrix.tp === 'number' &&
    typeof matrix.tn === 'number' &&
    typeof matrix.fp === 'number' &&
    typeof matrix.fn === 'number';

  return (
    <section className="saas-card flex flex-col p-5 sm:p-6">
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b-[1.5px] border-[#0A0A0A] pb-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center border-[1.5px] border-[#0A0A0A] bg-[#0A0A0A] text-[#FAFF38]">
            <Grid3x3 className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-editorial text-2xl font-extrabold uppercase text-[#0A0A0A] sm:text-3xl">
              Confusion Matrix (2×2)
            </h3>
            <p className="mt-0.5 font-mono text-[11px] text-ink-secondary">
              Actual vs predicted classification quadrants for binary spam detection
            </p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 border-[1.5px] border-[#0A0A0A] px-2.5 py-1 font-mono text-[10px] font-bold uppercase ${
            hasMatrix
              ? 'bg-[#0D9B5E] text-white'
              : 'bg-[#FAFF38] text-[#0A0A0A]'
          }`}
        >
          <AlertCircle className="h-3.5 w-3.5" />
          {hasMatrix ? 'Verified Test Data' : 'Artifact Missing'}
        </span>
      </div>

      {/* Explicit Missing Data Notice */}
      {!hasMatrix && (
        <div className="mb-5 flex items-start gap-2.5 border-[1.5px] border-[#0A0A0A] bg-[#FFF0F1] p-3.5 text-xs text-[#0A0A0A]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#E61E32]" />
          <p className="font-mono text-[11px] leading-relaxed">
            <strong className="uppercase text-[#B31222]">Evaluation Data Missing:</strong>{' '}
            No saved confusion matrix file exists in the repository (only{' '}
            <code className="bg-white px-1 font-bold">spam_model.pkl</code> is stored).
            Values are shown as <strong>—</strong> rather than fabricated. Hover any cell
            to inspect what each outcome represents.
          </p>
        </div>
      )}

      {/* Matrix Grid with Axis Labels */}
      <div className="flex flex-col items-center">
        <div className="mb-2 font-mono text-[10px] font-bold uppercase tracking-widest text-[#0A0A0A]">
          Predicted Class
        </div>

        <div className="grid w-full max-w-xl grid-cols-[auto_1fr_1fr] gap-2.5 sm:gap-3">
          {/* Corner spacer */}
          <div />
          <div className="border-[1.5px] border-[#0A0A0A] bg-[#0A0A0A] py-1.5 text-center font-mono text-[10px] font-bold uppercase tracking-wider text-[#FAFF38]">
            Pred: Ham
          </div>
          <div className="border-[1.5px] border-[#0A0A0A] bg-[#0A0A0A] py-1.5 text-center font-mono text-[10px] font-bold uppercase tracking-wider text-[#FAFF38]">
            Pred: Spam
          </div>

          {/* Row 1: Actual HAM */}
          <div className="flex items-center justify-center border-[1.5px] border-[#0A0A0A] bg-[#0A0A0A] px-2 py-4 font-mono text-[10px] font-bold uppercase tracking-wider text-white [writing-mode:vertical-rl] rotate-180">
            Actual: Ham
          </div>
          {MATRIX_CELLS.slice(0, 2).map((cell) => {
            const val = hasMatrix ? matrix[cell.key] : null;
            const isHovered = hoveredKey === cell.key;
            return (
              <button
                key={cell.key}
                type="button"
                onMouseEnter={() => setHoveredKey(cell.key)}
                onMouseLeave={() => setHoveredKey(null)}
                onFocus={() => setHoveredKey(cell.key)}
                onBlur={() => setHoveredKey(null)}
                className={`group flex min-h-[120px] flex-col items-center justify-center border-[1.5px] border-[#0A0A0A] p-4 text-center transition-all duration-150 sm:min-h-[138px] ${
                  cell.isCorrect
                    ? 'bg-[#E7F9F0] hover:bg-[#D1F3E2]'
                    : 'bg-[#FFF0F1] hover:bg-[#FDE0E3]'
                } ${isHovered ? '-translate-x-0.5 -translate-y-0.5 shadow-brutalSm' : ''}`}
              >
                <span
                  className={`inline-flex items-center gap-1 border border-[#0A0A0A] px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                    cell.isCorrect
                      ? 'bg-[#0D9B5E] text-white'
                      : 'bg-[#E61E32] text-white'
                  }`}
                >
                  {cell.isCorrect ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : (
                    <XCircle className="h-3 w-3" />
                  )}
                  {cell.shortLabel}
                </span>
                <span className="font-editorial mt-2.5 text-3xl font-extrabold text-[#0A0A0A] tabular-nums sm:text-4xl">
                  {val !== null ? val.toLocaleString() : '—'}
                </span>
                <span className="mt-1 font-mono text-[10px] font-bold uppercase text-ink-secondary">
                  {cell.title}
                </span>
              </button>
            );
          })}

          {/* Row 2: Actual SPAM */}
          <div className="flex items-center justify-center border-[1.5px] border-[#0A0A0A] bg-[#0A0A0A] px-2 py-4 font-mono text-[10px] font-bold uppercase tracking-wider text-white [writing-mode:vertical-rl] rotate-180">
            Actual: Spam
          </div>
          {MATRIX_CELLS.slice(2, 4).map((cell) => {
            const val = hasMatrix ? matrix[cell.key] : null;
            const isHovered = hoveredKey === cell.key;
            return (
              <button
                key={cell.key}
                type="button"
                onMouseEnter={() => setHoveredKey(cell.key)}
                onMouseLeave={() => setHoveredKey(null)}
                onFocus={() => setHoveredKey(cell.key)}
                onBlur={() => setHoveredKey(null)}
                className={`group flex min-h-[120px] flex-col items-center justify-center border-[1.5px] border-[#0A0A0A] p-4 text-center transition-all duration-150 sm:min-h-[138px] ${
                  cell.isCorrect
                    ? 'bg-[#E7F9F0] hover:bg-[#D1F3E2]'
                    : 'bg-[#FFF0F1] hover:bg-[#FDE0E3]'
                } ${isHovered ? '-translate-x-0.5 -translate-y-0.5 shadow-brutalSm' : ''}`}
              >
                <span
                  className={`inline-flex items-center gap-1 border border-[#0A0A0A] px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                    cell.isCorrect
                      ? 'bg-[#0D9B5E] text-white'
                      : 'bg-[#E61E32] text-white'
                  }`}
                >
                  {cell.isCorrect ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : (
                    <XCircle className="h-3 w-3" />
                  )}
                  {cell.shortLabel}
                </span>
                <span className="font-editorial mt-2.5 text-3xl font-extrabold text-[#0A0A0A] tabular-nums sm:text-4xl">
                  {val !== null ? val.toLocaleString() : '—'}
                </span>
                <span className="mt-1 font-mono text-[10px] font-bold uppercase text-ink-secondary">
                  {cell.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Hover Explanation Bar */}
      <div className="mt-5 min-h-[60px] border-[1.5px] border-[#0A0A0A] bg-[#FAF9F6] px-4 py-3">
        {activeCell ? (
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
            <span
              className={`px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                activeCell.isCorrect
                  ? 'bg-[#0D9B5E] text-white'
                  : 'bg-[#E61E32] text-white'
              }`}
            >
              {activeCell.title} ({activeCell.actual} → {activeCell.predicted})
            </span>
            <span className="text-[#0A0A0A]">{activeCell.explanation}</span>
          </div>
        ) : (
          <p className="font-mono text-[11px] text-ink-secondary">
            Hover or focus any quadrant above to see how True Positives, True Negatives,
            False Positives, and False Negatives impact SMS filtering.
          </p>
        )}
      </div>

      {/* Legend */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-4 font-mono text-[10px] font-bold uppercase text-ink-secondary">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 border border-[#0A0A0A] bg-[#0D9B5E]" />
          Correct Classification (TN / TP)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 border border-[#0A0A0A] bg-[#E61E32]" />
          Misclassification Error (FP / FN)
        </span>
      </div>
    </section>
  );
}
