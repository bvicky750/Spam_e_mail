import React from 'react';
import { FileSpreadsheet, Info } from 'lucide-react';

function fmtScore(val) {
  return typeof val === 'number' ? val.toFixed(4) : '—';
}

export default function ClassificationReportTable({ evaluation }) {
  const { spamMetrics, dataset } = evaluation;

  const rows = [
    {
      label: 'Ham (Legitimate)',
      badgeClass: 'bg-[#0D9B5E] text-white',
      precision: evaluation.hamMetrics?.precision ?? null,
      recall: evaluation.hamMetrics?.recall ?? null,
      f1: evaluation.hamMetrics?.f1 ?? null,
      support: `${dataset.testHamDerived.toLocaleString()}*`,
    },
    {
      label: 'Spam',
      badgeClass: 'bg-[#E61E32] text-white',
      precision: spamMetrics.precision,
      recall: spamMetrics.recall,
      f1: spamMetrics.f1,
      support: `${dataset.testSpamDerived.toLocaleString()}*`,
    },
  ];

  const summaryRows = [
    {
      label: 'Accuracy',
      value: evaluation.accuracy,
      note: 'Not stored in evaluation artifact',
    },
    {
      label: 'Macro Avg',
      precision: evaluation.macroAvg?.precision ?? null,
      recall: evaluation.macroAvg?.recall ?? null,
      f1: evaluation.macroAvg?.f1 ?? null,
      support: `${dataset.testTotalDerived.toLocaleString()}*`,
    },
    {
      label: 'Weighted Avg',
      precision: evaluation.weightedAvg?.precision ?? null,
      recall: evaluation.weightedAvg?.recall ?? null,
      f1: evaluation.weightedAvg?.f1 ?? null,
      support: `${dataset.testTotalDerived.toLocaleString()}*`,
    },
  ];

  return (
    <section className="saas-card overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b-[1.5px] border-[#0A0A0A] p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center border-[1.5px] border-[#0A0A0A] bg-[#0A0A0A] text-[#FAFF38]">
            <FileSpreadsheet className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-editorial text-2xl font-extrabold uppercase text-[#0A0A0A] sm:text-3xl">
              Classification Report
            </h3>
            <p className="mt-0.5 font-mono text-[11px] text-ink-secondary">
              Verified test-split performance summary — Complement Naive Bayes
            </p>
          </div>
        </div>
        <span className="acid-tag">80/20 Stratified Split</span>
      </div>

      {/* Model Performance Summary Highlight Strip */}
      <div className="grid grid-cols-1 gap-px border-b-[1.5px] border-[#0A0A0A] bg-[#0A0A0A] sm:grid-cols-3">
        {[
          {
            label: 'Spam Precision',
            value: spamMetrics.precision.toFixed(2),
            sub: '97.0% of flagged SMS are spam',
            accent: 'text-[#086D42]',
          },
          {
            label: 'Spam Recall',
            value: spamMetrics.recall.toFixed(2),
            sub: '93.0% of actual spam caught',
            accent: 'text-[#B31222]',
          },
          {
            label: 'Spam F1-Score',
            value: spamMetrics.f1.toFixed(4),
            sub: 'Primary selection metric',
            accent: 'text-[#0A0A0A]',
          },
        ].map((item) => (
          <div key={item.label} className="bg-[#FAF9F6] p-4 sm:p-5">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-ink-muted">
              {item.label}
            </span>
            <p className={`font-editorial mt-1 text-3xl font-extrabold tabular-nums ${item.accent}`}>
              {item.value}
            </p>
            <p className="mt-0.5 font-mono text-[10px] text-ink-secondary">{item.sub}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[580px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b-[1.5px] border-[#0A0A0A] bg-[#0A0A0A] font-mono text-[10px] font-bold uppercase tracking-widest text-[#FAFF38]">
              <th className="px-5 py-3">Class / Summary</th>
              <th className="px-4 py-3 text-right">Precision</th>
              <th className="px-4 py-3 text-right">Recall</th>
              <th className="px-4 py-3 text-right">F1-Score</th>
              <th className="px-5 py-3 text-right">Support</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line font-mono text-xs tabular-nums">
            {rows.map((row) => (
              <tr key={row.label} className="hover:bg-[#FAFF38]/20">
                <td className="px-5 py-3.5">
                  <span
                    className={`inline-flex border border-[#0A0A0A] px-2.5 py-0.5 text-[10px] font-bold uppercase ${row.badgeClass}`}
                  >
                    {row.label}
                  </span>
                </td>
                <td className="px-4 py-3.5 text-right font-bold text-[#0A0A0A]">
                  {fmtScore(row.precision)}
                </td>
                <td className="px-4 py-3.5 text-right font-bold text-[#0A0A0A]">
                  {fmtScore(row.recall)}
                </td>
                <td className="px-4 py-3.5 text-right font-bold text-[#0A0A0A]">
                  {fmtScore(row.f1)}
                </td>
                <td className="px-5 py-3.5 text-right text-ink-secondary">{row.support}</td>
              </tr>
            ))}

            {summaryRows.map((row) => (
              <tr key={row.label} className="bg-[#FAF9F6]">
                <td className="px-5 py-3 font-bold uppercase text-[#0A0A0A]">
                  {row.label}
                </td>
                {row.label === 'Accuracy' ? (
                  <>
                    <td className="px-4 py-3 text-right text-ink-muted">—</td>
                    <td className="px-4 py-3 text-right text-ink-muted">—</td>
                    <td className="px-4 py-3 text-right font-bold text-ink-muted">
                      {fmtScore(row.value)}
                    </td>
                    <td className="px-5 py-3 text-right text-ink-secondary">
                      {dataset.testTotalDerived.toLocaleString()}*
                    </td>
                  </>
                ) : (
                  <>
                    <td className="px-4 py-3 text-right text-ink-muted">
                      {fmtScore(row.precision)}
                    </td>
                    <td className="px-4 py-3 text-right text-ink-muted">
                      {fmtScore(row.recall)}
                    </td>
                    <td className="px-4 py-3 text-right text-ink-muted">
                      {fmtScore(row.f1)}
                    </td>
                    <td className="px-5 py-3 text-right text-ink-secondary">
                      {row.support}
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-start gap-2 border-t-[1.5px] border-[#0A0A0A] bg-[#FAF9F6] px-5 py-3 font-mono text-[10px] leading-relaxed text-ink-secondary">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0A0A0A]" />
        <p>
          <strong>*Derived held-out test support:</strong> Dataset total (5,572) minus
          fitted training samples stored inside <code className="font-bold text-[#0A0A0A]">spam_model.pkl</code>{' '}
          (4,457: 3,859 ham, 598 spam) = <strong>1,115</strong> test messages (966 ham, 149 spam).
          Missing cells (—) are intentionally blank because no full scikit-learn classification
          report artifact is saved in the project.
        </p>
      </div>
    </section>
  );
}
