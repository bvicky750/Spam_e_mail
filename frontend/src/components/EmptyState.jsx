import React from 'react';
import { BarChart3 } from 'lucide-react';

export default function EmptyState({
  icon: Icon = BarChart3,
  title,
  description,
  action,
  compact = false,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center ${
        compact ? 'px-4 py-8' : 'px-6 py-12'
      } ${className}`}
    >
      <div
        className={`flex items-center justify-center border-[1.5px] border-[#0A0A0A] bg-[#FAFF38] text-[#0A0A0A] shadow-brutalSm ${
          compact ? 'h-10 w-10' : 'h-12 w-12'
        }`}
      >
        <Icon className={compact ? 'h-5 w-5' : 'h-6 w-6'} />
      </div>
      <h3
        className={`font-editorial mt-4 font-extrabold uppercase text-[#0A0A0A] ${
          compact ? 'text-xl' : 'text-2xl'
        }`}
      >
        {title}
      </h3>
      {description && (
        <p className="mt-2 max-w-sm font-mono text-[11px] leading-relaxed text-ink-secondary">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
