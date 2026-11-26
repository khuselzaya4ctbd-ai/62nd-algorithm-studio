import {motion} from 'motion/react';
import {CheckCircle2, XCircle, ArrowDownRight} from 'lucide-react';
import {
  BRANCHING_SCENARIOS,
  type BranchingForm,
  type BranchingScenario,
} from '../types/algorithm';

interface BranchingSimulatorStageProps {
  scenario: BranchingScenario;
  branchingForm: BranchingForm;
  activePhase: number; // 0: Start, 1: Input, 2: Condition, 3: Branch Action, 4: End
  score: number;
  boolCondition: boolean;
  onSelectScenario: (scenarioId: BranchingScenario['id']) => void;
  onSelectBranchingForm: (form: BranchingForm) => void;
  onSelectPhase: (phase: number) => void;
}

export function BranchingSimulatorStage({
  scenario,
  branchingForm,
  activePhase,
  score,
  boolCondition,
  onSelectScenario,
  onSelectBranchingForm,
  onSelectPhase,
}: BranchingSimulatorStageProps) {
  const isTrueBranch = scenario.usesNumericScore ? score >= 60 : boolCondition;
  const isComplete = branchingForm === 'complete';
  const inputValueDisplay = scenario.usesNumericScore
    ? `${score} оноо`
    : boolCondition
      ? scenario.trueLabel
      : scenario.falseLabel;

  // Token coordinates in 900x550 SVG space
  const tokenPos = (() => {
    if (activePhase === 0) return {x: 450, y: 39};
    if (activePhase === 1) return {x: 450, y: 110};
    if (activePhase === 2) return {x: 450, y: 224};
    if (activePhase === 3) {
      if (isTrueBranch) return {x: 220, y: 365};
      return isComplete ? {x: 680, y: 365} : {x: 680, y: 336};
    }
    return {x: 450, y: 505};
  })();

  const evaluationText = scenario.usesNumericScore
    ? `${score} ≥ 60 → ${isTrueBranch ? 'ҮНЭН (Тийм)' : 'ХУДАЛ (Үгүй)'}`
    : isTrueBranch
      ? 'Нөхцөл: ҮНЭН (Тийм)'
      : 'Нөхцөл: ХУДАЛ (Үгүй)';

  return (
    <div className="flex flex-col gap-3">
      <div className="relative w-full rounded-xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm flex flex-col gap-4 overflow-hidden">
        {/* Top Row: Branching Form Switch (Гүйцэт vs Гүйцэт бус) + Scenario Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => onSelectBranchingForm('complete')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  isComplete
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Гүйцэт салаалалт
              </button>
              <button
                type="button"
                onClick={() => onSelectBranchingForm('incomplete')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  !isComplete
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Гүйцэт бус салаалалт
              </button>
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {BRANCHING_SCENARIOS.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => onSelectScenario(sc.id)}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    scenario.id === sc.id
                      ? 'bg-white text-slate-900 font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {sc.title}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-slate-600">
            <span>Оруулах: {inputValueDisplay}</span>
            <span aria-hidden="true">·</span>
            <span
              className={`font-semibold ${
                activePhase >= 2
                  ? isTrueBranch
                    ? 'text-emerald-700'
                    : 'text-rose-700'
                  : 'text-slate-700'
              }`}
            >
              {evaluationText}
            </span>
          </div>
        </div>

        {/* Interactive Flowgorithm-Style Flowchart Canvas */}
        <div className="relative flex items-center justify-center">
          <svg
            viewBox="0 0 900 550"
            className="w-full h-full max-h-[430px]"
            aria-label="Салаалсан алгоритмын Flowgorithm блок схем"
          >
            <defs>
              <marker
                id="arrowDark"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" />
              </marker>
              <marker
                id="arrowEmerald"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#059669" />
              </marker>
              <marker
                id="arrowRose"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#E11D48" />
              </marker>
              <marker
                id="arrowSky"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284C7" />
              </marker>
              <marker
                id="arrowViolet"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#7C3AED" />
              </marker>
            </defs>

            {/* Connector 0 -> 1: Эхлэл -> Оруулах */}
            <line
              x1="450"
              y1="62"
              x2="450"
              y2="84"
              stroke={activePhase >= 1 ? '#0284C7' : '#64748B'}
              strokeWidth={activePhase >= 1 ? '3' : '2.25'}
              markerEnd={activePhase >= 1 ? 'url(#arrowSky)' : 'url(#arrowDark)'}
            />

            {/* Connector 1 -> 2: Оруулах -> Нөхцөл */}
            <line
              x1="450"
              y1="134"
              x2="450"
              y2="156"
              stroke={activePhase >= 2 ? '#0284C7' : '#64748B'}
              strokeWidth={activePhase >= 2 ? '3' : '2.25'}
              strokeDasharray={activePhase >= 2 ? '6 5' : undefined}
              className={activePhase >= 2 ? 'animate-dash-flow' : ''}
              markerEnd={activePhase >= 2 ? 'url(#arrowSky)' : 'url(#arrowDark)'}
            />

            {/* Left Branch Path (Тийм): Exact diamond vertex (284,224) -> Action top (220,326) */}
            <path
              d="M 284 224 L 220 224 L 220 326"
              fill="none"
              stroke={
                activePhase >= 3 && isTrueBranch
                  ? '#059669'
                  : activePhase >= 3 && !isTrueBranch
                    ? '#CBD5E1'
                    : '#64748B'
              }
              strokeWidth={activePhase >= 3 && isTrueBranch ? '3.5' : '2.25'}
              strokeDasharray={activePhase >= 3 && isTrueBranch ? '6 5' : undefined}
              className={activePhase >= 3 && isTrueBranch ? 'animate-dash-flow' : ''}
              markerEnd={
                activePhase >= 3 && isTrueBranch ? 'url(#arrowEmerald)' : 'url(#arrowDark)'
              }
            />
            {/* Left Return to Junction Circle (220,402) -> (444,446) */}
            <path
              d="M 220 402 L 220 446 L 444 446"
              fill="none"
              stroke={
                activePhase >= 4 && isTrueBranch
                  ? '#059669'
                  : activePhase >= 3 && !isTrueBranch
                    ? '#CBD5E1'
                    : '#64748B'
              }
              strokeWidth={activePhase >= 4 && isTrueBranch ? '3.5' : '2.25'}
              strokeDasharray={activePhase >= 4 && isTrueBranch ? '6 5' : undefined}
              className={activePhase >= 4 && isTrueBranch ? 'animate-dash-flow' : ''}
            />

            {/* Right Branch Path (Үгүй): Exact diamond vertex (616,224) */}
            {isComplete ? (
              <>
                <path
                  d="M 616 224 L 680 224 L 680 326"
                  fill="none"
                  stroke={
                    activePhase >= 3 && !isTrueBranch
                      ? '#E11D48'
                      : activePhase >= 3 && isTrueBranch
                        ? '#CBD5E1'
                        : '#64748B'
                  }
                  strokeWidth={activePhase >= 3 && !isTrueBranch ? '3.5' : '2.25'}
                  strokeDasharray={activePhase >= 3 && !isTrueBranch ? '6 5' : undefined}
                  className={activePhase >= 3 && !isTrueBranch ? 'animate-dash-flow' : ''}
                  markerEnd={
                    activePhase >= 3 && !isTrueBranch ? 'url(#arrowRose)' : 'url(#arrowDark)'
                  }
                />
                <path
                  d="M 680 402 L 680 446 L 456 446"
                  fill="none"
                  stroke={
                    activePhase >= 4 && !isTrueBranch
                      ? '#E11D48'
                      : activePhase >= 3 && isTrueBranch
                        ? '#CBD5E1'
                        : '#64748B'
                  }
                  strokeWidth={activePhase >= 4 && !isTrueBranch ? '3.5' : '2.25'}
                  strokeDasharray={activePhase >= 4 && !isTrueBranch ? '6 5' : undefined}
                  className={activePhase >= 4 && !isTrueBranch ? 'animate-dash-flow' : ''}
                />
              </>
            ) : (
              /* Incomplete branching: clean Flowgorithm bypass straight down into merge circle */
              <>
                <path
                  d="M 616 224 L 680 224 L 680 446 L 456 446"
                  fill="none"
                  stroke={
                    activePhase >= 3 && !isTrueBranch
                      ? '#E11D48'
                      : activePhase >= 3 && isTrueBranch
                        ? '#CBD5E1'
                        : '#64748B'
                  }
                  strokeWidth={activePhase >= 3 && !isTrueBranch ? '3.5' : '2.25'}
                  strokeDasharray={activePhase >= 3 && !isTrueBranch ? '6 5' : undefined}
                  className={activePhase >= 3 && !isTrueBranch ? 'animate-dash-flow' : ''}
                />
                <text
                  x="696"
                  y="334"
                  textAnchor="start"
                  fontSize="12.5"
                  fontWeight="600"
                  fill={activePhase >= 3 && !isTrueBranch ? '#BE123C' : '#64748B'}
                >
                  Үйлдэл хийхгүй
                </text>
                <text
                  x="696"
                  y="352"
                  textAnchor="start"
                  fontSize="11.5"
                  fill="#64748B"
                >
                  (Шууд алгасна)
                </text>
              </>
            )}

            {/* Flowgorithm Merge Junction Circle */}
            <circle
              cx="450"
              cy="446"
              r="6"
              fill={activePhase >= 4 ? '#7C3AED' : '#FFFFFF'}
              stroke={activePhase >= 4 ? '#7C3AED' : '#64748B'}
              strokeWidth="2.5"
            />

            {/* Single Vertical Arrow: Merge Junction -> Дуусах */}
            <line
              x1="450"
              y1="452"
              x2="450"
              y2="480"
              stroke={activePhase >= 4 ? '#7C3AED' : '#64748B'}
              strokeWidth={activePhase >= 4 ? '3' : '2.25'}
              markerEnd={activePhase >= 4 ? 'url(#arrowViolet)' : 'url(#arrowDark)'}
            />

            {/* Branch Labels */}
            <text
              x="252"
              y="212"
              textAnchor="middle"
              fontSize="14.5"
              fontWeight="700"
              fill={
                activePhase >= 3 && isTrueBranch
                  ? '#059669'
                  : activePhase >= 3 && !isTrueBranch
                    ? '#CBD5E1'
                    : '#047857'
              }
            >
              {scenario.trueLabel}
            </text>
            <text
              x="648"
              y="212"
              textAnchor="middle"
              fontSize="14.5"
              fontWeight="700"
              fill={
                activePhase >= 3 && !isTrueBranch
                  ? '#E11D48'
                  : activePhase >= 3 && isTrueBranch
                    ? '#CBD5E1'
                    : '#BE123C'
              }
            >
              {scenario.falseLabel}
            </text>

            {/* Node 0: Эхлэл (Flowgorithm Purple Capsule) */}
            <g onClick={() => onSelectPhase(0)} className="cursor-pointer">
              <rect
                x="365"
                y="16"
                width="170"
                height="46"
                rx="23"
                fill={activePhase === 0 ? '#7C3AED' : '#EDE9FE'}
                stroke="#7C3AED"
                strokeWidth="2.5"
              />
              <text
                x="450"
                y="45"
                textAnchor="middle"
                fontSize="16"
                fontWeight="700"
                fill={activePhase === 0 ? '#FFFFFF' : '#3B0764'}
              >
                Эхлэл
              </text>
            </g>

            {/* Node 1: Оруулах утга (Flowgorithm Blue Parallelogram) */}
            <g onClick={() => onSelectPhase(1)} className="cursor-pointer">
              <polygon
                points="315,86 605,86 585,134 295,134"
                fill={activePhase === 1 ? '#0284C7' : '#DBEAFE'}
                stroke="#0284C7"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <text
                x="450"
                y="116"
                textAnchor="middle"
                fontSize="14.5"
                fontWeight="700"
                fill={activePhase === 1 ? '#FFFFFF' : '#0C4A6E'}
              >
                Оруулах: {scenario.inputLabel} = {inputValueDisplay}
              </text>
            </g>

            {/* Node 2: Condition Diamond (Flowgorithm Orange Diamond) */}
            <g onClick={() => onSelectPhase(2)} className="cursor-pointer">
              <polygon
                points="450,158 616,224 450,290 284,224"
                fill={activePhase === 2 ? '#EA580C' : '#FFEDD5'}
                stroke="#EA580C"
                strokeWidth="2.75"
                strokeLinejoin="round"
              />
              <text
                x="450"
                y="230"
                textAnchor="middle"
                fontSize="15.5"
                fontWeight="700"
                fill={activePhase === 2 ? '#FFFFFF' : '#7C2D12'}
              >
                {scenario.conditionLabel}
              </text>
            </g>

            {/* Node 3A: True Outcome (Flowgorithm Process Rectangle rx=4) */}
            <g onClick={() => onSelectPhase(3)} className="cursor-pointer">
              <rect
                x="110"
                y="328"
                width="220"
                height="74"
                rx="4"
                fill={
                  activePhase === 3 && isTrueBranch
                    ? '#059669'
                    : activePhase >= 3 && !isTrueBranch
                      ? '#F8FAFC'
                      : '#FEF3C7'
                }
                stroke={
                  activePhase === 3 && isTrueBranch
                    ? '#047857'
                    : activePhase >= 3 && !isTrueBranch
                      ? '#CBD5E1'
                      : '#D97706'
                }
                strokeWidth="2.5"
              />
              <text
                x="220"
                y="371"
                textAnchor="middle"
                fontSize="16"
                fontWeight="700"
                fill={
                  activePhase === 3 && isTrueBranch
                    ? '#FFFFFF'
                    : activePhase >= 3 && !isTrueBranch
                      ? '#94A3B8'
                      : '#78350F'
                }
              >
                {scenario.trueOutcome}
              </text>
            </g>

            {/* Node 3B: False Outcome (Only in Complete Branching) */}
            {isComplete && (
              <g onClick={() => onSelectPhase(3)} className="cursor-pointer">
                <rect
                  x="570"
                  y="328"
                  width="220"
                  height="74"
                  rx="4"
                  fill={
                    activePhase === 3 && !isTrueBranch
                      ? '#E11D48'
                      : activePhase >= 3 && isTrueBranch
                        ? '#F8FAFC'
                        : '#FEF3C7'
                  }
                  stroke={
                    activePhase === 3 && !isTrueBranch
                      ? '#BE123C'
                      : activePhase >= 3 && isTrueBranch
                        ? '#CBD5E1'
                        : '#D97706'
                  }
                  strokeWidth="2.5"
                />
                <text
                  x="680"
                  y="371"
                  textAnchor="middle"
                  fontSize="16"
                  fontWeight="700"
                  fill={
                    activePhase === 3 && !isTrueBranch
                      ? '#FFFFFF'
                      : activePhase >= 3 && isTrueBranch
                        ? '#94A3B8'
                        : '#78350F'
                  }
                >
                  {scenario.falseOutcome}
                </text>
              </g>
            )}

            {/* Node 4: Дуусах (Flowgorithm Purple Capsule) */}
            <g onClick={() => onSelectPhase(4)} className="cursor-pointer">
              <rect
                x="365"
                y="482"
                width="170"
                height="46"
                rx="23"
                fill={activePhase === 4 ? '#7C3AED' : '#EDE9FE'}
                stroke="#7C3AED"
                strokeWidth="2.5"
              />
              <text
                x="450"
                y="511"
                textAnchor="middle"
                fontSize="16"
                fontWeight="700"
                fill={activePhase === 4 ? '#FFFFFF' : '#3B0764'}
              >
                Дуусах
              </text>
            </g>

            {/* Animated Signal Token */}
            <motion.g
              animate={{x: tokenPos.x, y: tokenPos.y}}
              transition={{duration: 0.5, ease: [0.16, 1, 0.3, 1]}}
            >
              <circle
                cx="0"
                cy="0"
                r="11"
                fill={
                  activePhase >= 3
                    ? isTrueBranch
                      ? '#10B981'
                      : '#E11D48'
                    : activePhase === 2
                      ? '#EA580C'
                      : activePhase === 1
                        ? '#0284C7'
                        : '#7C3AED'
                }
                stroke="#FFFFFF"
                strokeWidth="3.5"
              />
            </motion.g>
          </svg>
        </div>

        {/* Bottom Pseudocode & Result Strip */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="font-mono text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5">
            <span className="font-semibold text-sky-700">ОРУУЛАХ</span> ({scenario.inputLabel}={inputValueDisplay}){' '}
            <span className="font-semibold text-sky-700">ХЭРЭВ</span> ({scenario.conditionLabel}){' '}
            <span className="font-semibold text-emerald-700">БОЛ</span> {scenario.trueOutcome}
            {isComplete && (
              <>
                {' '}
                <span className="font-semibold text-rose-700">ҮГҮЙ БОЛ</span>{' '}
                {scenario.falseOutcome}
              </>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold">
            {isTrueBranch ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-700">
                <CheckCircle2 className="w-4 h-4" />
                Үр дүн: {scenario.trueOutcome}
              </span>
            ) : isComplete ? (
              <span className="inline-flex items-center gap-1.5 text-rose-700">
                <XCircle className="w-4 h-4" />
                Үр дүн: {scenario.falseOutcome}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-slate-600">
                <ArrowDownRight className="w-4 h-4 text-rose-600" />
                Үр дүн: Үйлдэлгүй шууд дуусна
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
