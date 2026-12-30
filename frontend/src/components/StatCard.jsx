import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { useAnimatedNumber } from '../hooks/useAnimatedNumber.js';

const TONE_MAP = {
  brand: {
    iconWrap: 'bg-[#FAFF38] text-[#0A0A0A] border-[#0A0A0A]',
    bar: 'bg-[#0A0A0A]',
    tagBg: 'bg-[#FAFF38] text-[#0A0A0A]',
  },
  secondary: {
    iconWrap: 'bg-[#0A0A0A] text-[#FAFF38] border-[#0A0A0A]',
    bar: 'bg-[#FAFF38] border-r border-[#0A0A0A]',
    tagBg: 'bg-[#0A0A0A] text-[#FAFF38]',
  },
  success: {
    iconWrap: 'bg-[#0D9B5E] text-white border-[#0A0A0A]',
    bar: 'bg-[#0D9B5E]',
    tagBg: 'bg-[#E7F9F0] text-[#086D42]',
  },
  danger: {
    iconWrap: 'bg-[#E61E32] text-white border-[#0A0A0A]',
    bar: 'bg-[#E61E32]',
    tagBg: 'bg-[#FFF0F1] text-[#B31222]',
  },
};

export default function StatCard({
  label,
  value,
  isPercentage = false,
  subtext,
  icon: Icon,
  tone = 'brand',
  trend = null,
  progressValue = null,
}) {
  const styles = TONE_MAP[tone] || TONE_MAP.brand;
  const numericTarget = Number.isFinite(value) ? value : 0;
  const animated = useAnimatedNumber(numericTarget);

  const formattedValue = isPercentage
    ? `${animated.toFixed(1)}%`
    : Math.round(animated).toLocaleString();

  let trendNode = null;
  if (trend && Number.isFinite(trend.value)) {
    const rounded = Number(trend.value.toFixed(1));
    const isUp = rounded > 0;
    const isDown = rounded < 0;
    const isPositive = trend.invertColor ? isDown : isUp;
    const isNegative = trend.invertColor ? isUp : isDown;

    const pillClass = isPositive
      ? 'bg-[#0D9B5E] text-white'
      : isNegative
        ? 'bg-[#E61E32] text-white'
        : 'bg-[#0A0A0A] text-white';

    const TrendIcon = isUp ? TrendingUp : isDown ? TrendingDown : Minus;

    trendNode = (
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tabular-nums ${pillClass}`}
      >
        <TrendIcon className="h-3 w-3" />
        {isUp ? '+' : ''}
        {rounded}
        {trend.suffix || '%'}
      </span>
    );
  }

  return (
    <div className="saas-card-interactive p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="acid-tag">{label}</span>
          <p className="font-editorial mt-3 text-4xl font-extrabold tracking-tight text-[#0A0A0A] tabular-nums sm:text-[42px]">
            {formattedValue}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center border-[1.5px] ${styles.iconWrap}`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>

      {progressValue !== null ? (
        <div className="mt-4">
          <div className="h-2.5 w-full overflow-hidden border-[1.5px] border-[#0A0A0A] bg-[#F4F4F0]">
            <div
              className={`h-full transition-all duration-500 ${styles.bar}`}
              style={{ width: `${Math.min(100, Math.max(0, progressValue))}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="truncate font-mono text-[10px] uppercase tracking-wider text-ink-secondary">
              {subtext}
            </span>
            {trendNode}
          </div>
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2.5">
          <span className="truncate font-mono text-[10px] uppercase tracking-wider text-ink-secondary">
            {subtext}
          </span>
          {trendNode}
        </div>
      )}
    </div>
  );
}
