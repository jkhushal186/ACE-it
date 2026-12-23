import React, { useMemo, useRef, useState } from 'react';
import type { CandlePoint } from '../types/trading';

interface LiveChartProps {
  candles: CandlePoint[];
  mode: 'line' | 'candle';
  isPositive: boolean;
  currency: '₹' | '$';
  sessionHigh?: number;
  sessionLow?: number;
  onHoverCandle?: (candle: CandlePoint | null) => void;
}

export const LiveChart: React.FC<LiveChartProps> = ({
  candles,
  mode,
  isPositive,
  currency,
  sessionHigh,
  sessionLow,
  onHoverCandle,
}) => {
  const containerRef = useRef<SVGSVGElement | null>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const width = 360;
  const height = 204;
  const padTop = 20;
  const padBottom = 38; // room for subtle volume bars
  const padRight = 58;
  const chartW = width - padRight;
  const chartH = height - padTop - padBottom;

  const stats = useMemo(() => {
    const lows = candles.map((c) => c.low);
    const highs = candles.map((c) => c.high);
    const vols = candles.map((c) => c.volume);
    const min = Math.min(...lows);
    const max = Math.max(...highs);
    const range = max - min || 1;
    const maxVol = Math.max(...vols) || 1;
    return { min, max, range, maxVol };
  }, [candles]);

  const toY = (val: number) =>
    padTop + chartH - ((val - stats.min) / stats.range) * chartH;

  const stepX = candles.length > 1 ? chartW / (candles.length - 1) : chartW;
  const color = isPositive ? '#16A34A' : '#DC2626';
  const fillTop = isPositive ? 'rgba(22,163,74,0.20)' : 'rgba(220,38,38,0.20)';
  const fillBot = isPositive ? 'rgba(22,163,74,0.01)' : 'rgba(220,38,38,0.01)';

  const linePath = useMemo(() => {
    return candles
      .map((c, i) => {
        const x = i * stepX;
        const y = toY(c.close);
        return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [candles, stepX, stats]);

  const areaPath = `${linePath} L${((candles.length - 1) * stepX).toFixed(1)},${(
    padTop + chartH
  ).toFixed(1)} L0,${(padTop + chartH).toFixed(1)} Z`;

  const lastCandle = candles[candles.length - 1];
  const lastY = lastCandle ? toY(lastCandle.close) : padTop;
  const lastX = (candles.length - 1) * stepX;

  const displayHigh = sessionHigh ?? stats.max;
  const displayLow = sessionLow ?? stats.min;

  const handlePointer = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!containerRef.current || candles.length === 0) return;
    const rect = containerRef.current.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * width;
    const clampedX = Math.max(0, Math.min(chartW, relX));
    const idx = Math.round(clampedX / stepX);
    const safeIdx = Math.max(0, Math.min(candles.length - 1, idx));
    setHoverIdx(safeIdx);
    onHoverCandle?.(candles[safeIdx]);
  };

  const handleLeave = () => {
    setHoverIdx(null);
    onHoverCandle?.(null);
  };

  const activeCandle = hoverIdx !== null ? candles[hoverIdx] : null;
  const activeX = hoverIdx !== null ? hoverIdx * stepX : lastX;
  const activeY = activeCandle ? toY(activeCandle.close) : lastY;

  const gridLevels = [0, 0.33, 0.66, 1];

  const formatCallout = (v: number) =>
    v.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  return (
    <div className="relative w-full select-none">
      {/* Crisp floating Session High & Low callouts matching mockups */}
      <div className="pointer-events-none absolute right-[60px] top-[1px] z-10 rounded-[5px] bg-white/95 px-1.5 py-[1px] text-[9px] font-semibold text-[#111827] shadow-[0_1px_2px_rgba(0,0,0,0.06)] border border-[#E5E7EB] font-mono tabular-nums">
        <span className="font-sans text-[#4B5563] font-medium">Session High: </span>
        {formatCallout(displayHigh)}
      </div>
      <div className="pointer-events-none absolute right-[60px] bottom-[34px] z-10 rounded-[5px] bg-white/95 px-1.5 py-[1px] text-[9px] font-semibold text-[#111827] shadow-[0_1px_2px_rgba(0,0,0,0.06)] border border-[#E5E7EB] font-mono tabular-nums">
        <span className="font-sans text-[#4B5563] font-medium">Session Low: </span>
        {formatCallout(displayLow)}
      </div>

      <svg
        ref={containerRef}
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-[208px] touch-none cursor-crosshair overflow-visible"
        onPointerDown={handlePointer}
        onPointerMove={handlePointer}
        onPointerUp={handleLeave}
        onPointerLeave={handleLeave}
      >
        <defs>
          <linearGradient id={`areaGrad-${isPositive ? 'up' : 'dn'}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={fillTop} />
            <stop offset="100%" stopColor={fillBot} />
          </linearGradient>
        </defs>

        {/* Subtle horizontal price grid + axis labels */}
        {gridLevels.map((g) => {
          const val = stats.max - g * stats.range;
          const y = padTop + g * chartH;
          return (
            <g key={g}>
              <line
                x1={0}
                y1={y}
                x2={chartW}
                y2={y}
                stroke="#111827"
                strokeOpacity="0.07"
              />
              <text
                x={chartW + 6}
                y={y + 3}
                fontSize="8.5"
                fill="#6B7280"
                fontFamily="JetBrains Mono, monospace"
              >
                {val >= 1000
                  ? `${val.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
                  : `${currency}${val.toFixed(1)}`}
              </text>
            </g>
          );
        })}

        {/* Volume histogram at base */}
        {candles.map((c, i) => {
          const vH = (c.volume / stats.maxVol) * 24;
          const x = i * stepX;
          const bull = c.close >= c.open;
          return (
            <rect
              key={`v-${i}`}
              x={x - 1.7}
              y={height - vH - 3}
              width={3.4}
              height={Math.max(2, vH)}
              rx={0.6}
              fill={bull ? 'rgba(22,163,74,0.24)' : 'rgba(220,38,38,0.24)'}
            />
          );
        })}

        {/* Line / Area chart mode */}
        {mode === 'line' ? (
          <>
            <path d={areaPath} fill={`url(#areaGrad-${isPositive ? 'up' : 'dn'})`} />
            <path
              d={linePath}
              fill="none"
              stroke={color}
              strokeWidth="2.1"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          </>
        ) : (
          candles.map((c, i) => {
            const x = i * stepX;
            const bull = c.close >= c.open;
            const cColor = bull ? '#16A34A' : '#DC2626';
            const bodyTop = toY(Math.max(c.open, c.close));
            const bodyBot = toY(Math.min(c.open, c.close));
            const bodyH = Math.max(2, bodyBot - bodyTop);
            return (
              <g key={`c-${i}`}>
                <line
                  x1={x}
                  y1={toY(c.high)}
                  x2={x}
                  y2={toY(c.low)}
                  stroke={cColor}
                  strokeWidth="1.2"
                />
                <rect
                  x={x - 2.3}
                  y={bodyTop}
                  width={4.6}
                  height={bodyH}
                  rx={0.5}
                  fill={cColor}
                />
              </g>
            );
          })
        )}

        {/* Dotted live price marker line */}
        <line
          x1={0}
          y1={lastY}
          x2={chartW}
          y2={lastY}
          stroke={color}
          strokeWidth="1"
          strokeDasharray="2 2.5"
          opacity="0.7"
        />
        <rect
          x={chartW + 2}
          y={lastY - 8.5}
          width={54}
          height={17}
          rx={4.5}
          fill={color}
        />
        <text
          x={chartW + 29}
          y={lastY + 3}
          textAnchor="middle"
          fontSize="8.2"
          fontWeight="700"
          fill="#FFFFFF"
          fontFamily="JetBrains Mono, monospace"
        >
          {lastCandle
            ? lastCandle.close >= 1000
              ? lastCandle.close.toLocaleString('en-IN', { maximumFractionDigits: 0 })
              : lastCandle.close.toFixed(2)
            : '—'}
        </text>

        {/* Live endpoint dot */}
        <circle cx={lastX} cy={lastY} r="3.4" fill={color} stroke="#FFFFFF" strokeWidth="1.1" />

        {/* Crosshair scrubber when dragging/hovering */}
        {activeCandle && (
          <g>
            <line
              x1={activeX}
              y1={padTop}
              x2={activeX}
              y2={height - 4}
              stroke="#0D0E12"
              strokeWidth="1"
              strokeDasharray="2 2"
              opacity="0.45"
            />
            <line
              x1={0}
              y1={activeY}
              x2={chartW}
              y2={activeY}
              stroke="#0D0E12"
              strokeWidth="1"
              strokeDasharray="2 2"
              opacity="0.3"
            />
            <circle cx={activeX} cy={activeY} r="4.5" fill="#0D0E12" stroke="#FFFFFF" strokeWidth="1.8" />
          </g>
        )}
      </svg>
    </div>
  );
};
