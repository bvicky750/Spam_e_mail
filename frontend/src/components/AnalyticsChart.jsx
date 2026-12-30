import React from 'react';

export default function AnalyticsChart({
  title,
  subtitle,
  action,
  children,
  className = '',
}) {
  return (
    <section className={`saas-card flex flex-col p-5 sm:p-6 ${className}`}>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-line pb-3.5">
        <div className="min-w-0">
          <h2 className="font-editorial text-2xl font-extrabold uppercase tracking-tight text-[#0A0A0A]">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-1 font-mono text-[11px] text-ink-secondary">{subtitle}</p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      <div className="min-w-0 flex-1">{children}</div>
    </section>
  );
}
