import React from 'react';

export function SkeletonBlock({ className = '' }) {
  return <div className={`skeleton-shimmer ${className}`} aria-hidden="true" />;
}

export function CardSkeleton({ rows = 3 }) {
  return (
    <div className="saas-card p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <SkeletonBlock className="h-4 w-36" />
        <SkeletonBlock className="h-8 w-8 rounded-xl" />
      </div>
      <div className="mt-5 space-y-3">
        {Array.from({ length: rows }).map((_, i) => (
          <SkeletonBlock
            key={i}
            className={`h-3.5 ${i === rows - 1 ? 'w-2/3' : 'w-full'}`}
          />
        ))}
      </div>
    </div>
  );
}

export function ChartSkeleton({ height = 'h-64' }) {
  return (
    <div className="saas-card p-5 sm:p-6">
      <div className="mb-4 space-y-2">
        <SkeletonBlock className="h-4 w-44" />
        <SkeletonBlock className="h-3 w-64" />
      </div>
      <SkeletonBlock className={`w-full rounded-xl ${height}`} />
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="saas-card p-5">
      <div className="flex items-start justify-between">
        <div className="space-y-2.5">
          <SkeletonBlock className="h-3 w-28" />
          <SkeletonBlock className="h-7 w-16" />
        </div>
        <SkeletonBlock className="h-10 w-10 rounded-xl" />
      </div>
      <SkeletonBlock className="mt-4 h-3 w-36" />
    </div>
  );
}
