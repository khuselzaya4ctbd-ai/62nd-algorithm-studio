import type {ReactNode} from 'react';

export type FlowgorithmKind =
  | 'terminator'
  | 'input'
  | 'output'
  | 'process'
  | 'condition'
  | 'loop-back';

interface FlowgorithmPalette {
  fill: string;
  stroke: string;
  text: string;
  activeFill: string;
  activeStroke: string;
  activeText: string;
}

export const FLOWGORITHM_PALETTE: Record<FlowgorithmKind, FlowgorithmPalette> = {
  terminator: {
    fill: '#EDE9FE',
    stroke: '#7C3AED',
    text: '#3B0764',
    activeFill: '#7C3AED',
    activeStroke: '#5B21B6',
    activeText: '#FFFFFF',
  },
  input: {
    fill: '#DBEAFE',
    stroke: '#0284C7',
    text: '#0C4A6E',
    activeFill: '#0284C7',
    activeStroke: '#0369A1',
    activeText: '#FFFFFF',
  },
  output: {
    fill: '#DCFCE7',
    stroke: '#16A34A',
    text: '#14532D',
    activeFill: '#059669',
    activeStroke: '#047857',
    activeText: '#FFFFFF',
  },
  process: {
    fill: '#FEF3C7',
    stroke: '#D97706',
    text: '#78350F',
    activeFill: '#D97706',
    activeStroke: '#B45309',
    activeText: '#FFFFFF',
  },
  condition: {
    fill: '#FFEDD5',
    stroke: '#EA580C',
    text: '#7C2D12',
    activeFill: '#EA580C',
    activeStroke: '#C2410C',
    activeText: '#FFFFFF',
  },
  'loop-back': {
    fill: '#F1F5F9',
    stroke: '#475569',
    text: '#1E293B',
    activeFill: '#0284C7',
    activeStroke: '#0369A1',
    activeText: '#FFFFFF',
  },
};

interface FlowgorithmBlockProps {
  kind: FlowgorithmKind;
  label: string;
  stepNumber?: string;
  active?: boolean;
  error?: boolean;
  dimmed?: boolean;
  dashed?: boolean;
  compact?: boolean;
  onClick?: () => void;
  rightBadge?: ReactNode;
  className?: string;
}

/**
 * Renders an authentic Flowgorithm vector shape (Capsule, Slanted Parallelogram,
 * Sharp Process Rectangle, or Diamond) with non-distorted centered typography.
 */
export function FlowgorithmBlock({
  kind,
  label,
  stepNumber,
  active = false,
  error = false,
  dimmed = false,
  dashed = false,
  compact = false,
  onClick,
  rightBadge,
  className = '',
}: FlowgorithmBlockProps) {
  const palette = FLOWGORITHM_PALETTE[kind];
  const fill = error
    ? '#E11D48'
    : active
      ? palette.activeFill
      : dimmed
        ? '#F8FAFC'
        : palette.fill;
  const stroke = error
    ? '#BE123C'
    : active
      ? palette.activeStroke
      : dimmed
        ? '#CBD5E1'
        : palette.stroke;
  const textColor = error
    ? '#FFFFFF'
    : active
      ? palette.activeText
      : dimmed
        ? '#94A3B8'
        : palette.text;

  const heightClass =
    kind === 'condition'
      ? compact
        ? 'min-h-[56px]'
        : 'min-h-[64px]'
      : compact
        ? 'min-h-[40px]'
        : 'min-h-[44px]';

  const horizontalPadding =
    kind === 'condition'
      ? 'px-10 py-2.5'
      : kind === 'input' || kind === 'output'
        ? 'px-7 py-2'
        : 'px-4 py-2';

  const content = (
    <div
      className={`relative w-full ${heightClass} flex items-center justify-center select-none transition-transform ${
        onClick ? 'cursor-pointer hover:scale-[1.01]' : ''
      } ${className}`}
    >
      {/* Vector Flowgorithm Backdrop */}
      <svg
        viewBox={kind === 'condition' ? '0 0 320 76' : '0 0 320 48'}
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        {kind === 'terminator' && (
          <rect
            x="24"
            y="2"
            width="272"
            height="44"
            rx="22"
            fill={fill}
            stroke={stroke}
            strokeWidth="2.5"
          />
        )}
        {(kind === 'input' || kind === 'output') && (
          <polygon
            points="22,2 316,2 298,46 4,46"
            fill={fill}
            stroke={stroke}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        )}
        {(kind === 'process' || kind === 'loop-back') && (
          <rect
            x="4"
            y="2"
            width="312"
            height="44"
            rx="4"
            fill={fill}
            stroke={stroke}
            strokeWidth="2.5"
            strokeDasharray={dashed ? '6 4' : undefined}
          />
        )}
        {kind === 'condition' && (
          <polygon
            points="160,2 316,38 160,74 4,38"
            fill={fill}
            stroke={stroke}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        )}
      </svg>

      {/* Non-skewed Text Content */}
      <div
        className={`relative z-10 w-full ${horizontalPadding} flex items-center justify-center gap-1.5 text-center text-xs font-semibold leading-snug`}
        style={{color: textColor}}
      >
        {stepNumber && (
          <span className="font-mono text-[10px] opacity-75 tabular-nums shrink-0">
            {stepNumber}
          </span>
        )}
        <span className="break-words">{label}</span>
        {rightBadge && <span className="shrink-0">{rightBadge}</span>}
      </div>
    </div>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className="w-full text-left block">
        {content}
      </button>
    );
  }

  return content;
}

interface FlowConnectorProps {
  active?: boolean;
  tone?: 'sky' | 'emerald' | 'amber' | 'violet' | 'slate';
  height?: number;
}

export function FlowConnector({
  active = false,
  tone = 'slate',
  height = 18,
}: FlowConnectorProps) {
  const color = !active
    ? '#94A3B8'
    : tone === 'emerald'
      ? '#059669'
      : tone === 'amber'
        ? '#D97706'
        : tone === 'violet'
          ? '#7C3AED'
          : '#0284C7';

  return (
    <div className="w-full flex items-center justify-center" aria-hidden="true">
      <svg
        width="16"
        height={height}
        viewBox={`0 0 16 ${height}`}
        className="overflow-visible"
      >
        <line
          x1="8"
          y1="0"
          x2="8"
          y2={height - 6}
          stroke={color}
          strokeWidth={active ? '2.5' : '2'}
        />
        <polygon
          points={`3,${height - 7} 13,${height - 7} 8,${height}`}
          fill={color}
        />
      </svg>
    </div>
  );
}
