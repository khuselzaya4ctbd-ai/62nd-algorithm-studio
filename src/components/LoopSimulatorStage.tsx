import {motion} from 'motion/react';
import {CheckCircle2, RotateCw, Scale} from 'lucide-react';
import {
  LOOP_SCENARIOS,
  type LoopFrame,
  type LoopNodeId,
  type LoopScenario,
} from '../types/algorithm';

interface LoopSimulatorStageProps {
  scenario: LoopScenario;
  currentFrame: LoopFrame;
  targetCount: number;
  onSelectScenario: (id: LoopScenario['id']) => void;
  onJumpToNode: (nodeId: LoopNodeId) => void;
}

export function LoopSimulatorStage({
  scenario,
  currentFrame,
  targetCount,
  onSelectScenario,
  onJumpToNode,
}: LoopSimulatorStageProps) {
  const {
    nodeId,
    iteration,
    activePass,
    conditionResult,
    currentValueLabel,
    targetValueLabel,
    comparisonFormula,
  } = currentFrame;

  const orbPos = (() => {
    switch (nodeId) {
      case 'start':
        return {x: 270, y: 36, color: '#7C3AED'};
      case 'input':
        return {x: 270, y: 97, color: '#0284C7'};
      case 'condition':
        return {
          x: 270,
          y: 222,
          color: conditionResult === 'false' ? '#059669' : '#EA580C',
        };
      case 'action-1':
        return {x: 270, y: 330, color: '#D97706'};
      case 'action-2':
        return {x: 270, y: 396, color: '#D97706'};
      case 'loop-back':
        return {x: 68, y: 292, color: '#0284C7'};
      case 'end':
        return {x: 505, y: 319, color: '#7C3AED'};
    }
  })();

  const fillRatio =
    nodeId === 'end'
      ? 1
      : nodeId === 'action-1' && scenario.id === 'tea-volume'
      ? Math.min(1, (iteration + 0.6) / targetCount)
      : Math.min(1, iteration / targetCount);

  const isComparingNow = nodeId === 'condition';

  return (
    <div className="flex flex-col gap-3">
      <div className="relative w-full rounded-xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm flex flex-col gap-4 overflow-hidden">
        {/* Top Scenario / Comparison Criterion Selector */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {LOOP_SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => onSelectScenario(sc.id)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  scenario.id === sc.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {sc.title}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-slate-600">
            <span>Оруулах: N = {targetCount}</span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-slate-900">
              {comparisonFormula}
            </span>
          </div>
        </div>

        {/* Main Split Inside Stage: Flowchart (Left) + Concrete Comparison Visual (Right) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
          {/* Interactive Flowgorithm While-Loop Flowchart */}
          <div className="md:col-span-7 flex items-center justify-center">
            <svg
              viewBox="0 0 600 468"
              className="w-full h-full max-h-[395px]"
              aria-label="Давталттай алгоритмын Flowgorithm блок схем"
            >
              <defs>
                <marker
                  id="loopArrowDark"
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
                  id="loopArrowSky"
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
                  id="loopArrowAmber"
                  viewBox="0 0 10 10"
                  refX="9"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#D97706" />
                </marker>
                <marker
                  id="loopArrowEmerald"
                  viewBox="0 0 10 10"
                  refX="9"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#059669" />
                </marker>
              </defs>

              {/* Start -> Input */}
              <line
                x1="270"
                y1="58"
                x2="270"
                y2="74"
                stroke={nodeId !== 'start' ? '#0284C7' : '#64748B'}
                strokeWidth="2.5"
                markerEnd={nodeId !== 'start' ? 'url(#loopArrowSky)' : 'url(#loopArrowDark)'}
              />

              {/* Input -> Loop Junction Circle */}
              <line
                x1="270"
                y1="118"
                x2="270"
                y2="132"
                stroke={nodeId !== 'start' && nodeId !== 'input' ? '#0284C7' : '#64748B'}
                strokeWidth="2.5"
              />

              {/* Junction Circle -> While Diamond */}
              <line
                x1="270"
                y1="146"
                x2="270"
                y2="162"
                stroke={nodeId !== 'start' && nodeId !== 'input' ? '#0284C7' : '#64748B'}
                strokeWidth="2.5"
                markerEnd={
                  nodeId !== 'start' && nodeId !== 'input'
                    ? 'url(#loopArrowSky)'
                    : 'url(#loopArrowDark)'
                }
              />

              {/* While Diamond -> Action 1 (Тийм) */}
              <line
                x1="270"
                y1="280"
                x2="270"
                y2="304"
                stroke={
                  nodeId === 'action-1' || nodeId === 'action-2'
                    ? '#D97706'
                    : '#64748B'
                }
                strokeWidth="2.5"
                markerEnd={
                  nodeId === 'action-1' || nodeId === 'action-2'
                    ? 'url(#loopArrowAmber)'
                    : 'url(#loopArrowDark)'
                }
              />

              {/* Action 1 -> Action 2 */}
              <line
                x1="270"
                y1="354"
                x2="270"
                y2="370"
                stroke={
                  nodeId === 'action-2' || nodeId === 'loop-back'
                    ? '#D97706'
                    : '#64748B'
                }
                strokeWidth="2.5"
                markerEnd={
                  nodeId === 'action-2' || nodeId === 'loop-back'
                    ? 'url(#loopArrowAmber)'
                    : 'url(#loopArrowDark)'
                }
              />

              {/* Authentic Flowgorithm Loop-Back Path: Action 2 bottom -> Left -> Up -> Junction Circle */}
              <path
                d="M 270 420 L 270 444 L 68 444 L 68 140 L 262 140"
                fill="none"
                stroke={nodeId === 'loop-back' ? '#0284C7' : '#64748B'}
                strokeWidth={nodeId === 'loop-back' ? '3.5' : '2.25'}
                strokeDasharray={
                  nodeId === 'loop-back' || nodeId === 'action-1' || nodeId === 'action-2'
                    ? '6 5'
                    : undefined
                }
                className={
                  nodeId === 'loop-back' || nodeId === 'action-1' || nodeId === 'action-2'
                    ? 'animate-dash-flow'
                    : ''
                }
                markerEnd={
                  nodeId === 'loop-back' ? 'url(#loopArrowSky)' : 'url(#loopArrowDark)'
                }
              />

              {/* Flowgorithm Loop Junction Circle */}
              <circle
                cx="270"
                cy="140"
                r="6"
                fill={nodeId === 'loop-back' || nodeId === 'condition' ? '#0284C7' : '#FFFFFF'}
                stroke={nodeId === 'loop-back' || nodeId === 'condition' ? '#0284C7' : '#64748B'}
                strokeWidth="2.5"
              />

              {/* Exit Path (Үгүй -> Дуусах) */}
              <path
                d="M 416 222 L 505 222 L 505 294"
                fill="none"
                stroke={
                  nodeId === 'end' || conditionResult === 'false' ? '#059669' : '#64748B'
                }
                strokeWidth={nodeId === 'end' || conditionResult === 'false' ? '3.5' : '2.25'}
                markerEnd={
                  nodeId === 'end' || conditionResult === 'false'
                    ? 'url(#loopArrowEmerald)'
                    : 'url(#loopArrowDark)'
                }
              />

              {/* Labels */}
              <text
                x="256"
                y="296"
                textAnchor="end"
                fontSize="13.5"
                fontWeight="700"
                fill={conditionResult === 'true' ? '#EA580C' : '#475569'}
              >
                Тийм
              </text>
              <text
                x="460"
                y="210"
                textAnchor="middle"
                fontSize="13.5"
                fontWeight="700"
                fill={conditionResult === 'false' ? '#059669' : '#475569'}
              >
                Үгүй
              </text>
              <text
                x="56"
                y="296"
                textAnchor="end"
                fontSize="11.5"
                fontWeight="600"
                fill={nodeId === 'loop-back' ? '#0284C7' : '#64748B'}
              >
                Буцах
              </text>

              {/* Node: Эхлэл (Flowgorithm Purple Capsule) */}
              <g onClick={() => onJumpToNode('start')} className="cursor-pointer">
                <rect
                  x="185"
                  y="14"
                  width="170"
                  height="44"
                  rx="22"
                  fill={nodeId === 'start' ? '#7C3AED' : '#EDE9FE'}
                  stroke="#7C3AED"
                  strokeWidth="2.5"
                />
                <text
                  x="270"
                  y="41"
                  textAnchor="middle"
                  fontSize="15"
                  fontWeight="700"
                  fill={nodeId === 'start' ? '#FFFFFF' : '#3B0764'}
                >
                  Эхлэл
                </text>
              </g>

              {/* Node: Оруулах утга (Flowgorithm Blue Parallelogram) */}
              <g onClick={() => onJumpToNode('input')} className="cursor-pointer">
                <polygon
                  points="160,76 400,76 380,118 140,118"
                  fill={nodeId === 'input' ? '#0284C7' : '#DBEAFE'}
                  stroke="#0284C7"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                <text
                  x="270"
                  y="102"
                  textAnchor="middle"
                  fontSize="13"
                  fontWeight="700"
                  fill={nodeId === 'input' ? '#FFFFFF' : '#0C4A6E'}
                >
                  Оруулах: N = {targetCount} {scenario.unitLabel}
                </text>
              </g>

              {/* Node: While Condition Diamond (Flowgorithm Orange Diamond) */}
              <g onClick={() => onJumpToNode('condition')} className="cursor-pointer">
                <polygon
                  points="270,164 416,222 270,280 124,222"
                  fill={
                    nodeId === 'condition'
                      ? conditionResult === 'false'
                        ? '#059669'
                        : '#EA580C'
                      : '#FFEDD5'
                  }
                  stroke={conditionResult === 'false' ? '#059669' : '#EA580C'}
                  strokeWidth="2.75"
                  strokeLinejoin="round"
                />
                <text
                  x="270"
                  y="227"
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="700"
                  fill={nodeId === 'condition' ? '#FFFFFF' : '#7C2D12'}
                >
                  {scenario.conditionTemplate(targetCount)}
                </text>
              </g>

              {/* Node: Action 1 (Equal-Width Flowgorithm Process Rectangle rx=4) */}
              <g onClick={() => onJumpToNode('action-1')} className="cursor-pointer">
                <rect
                  x="160"
                  y="306"
                  width="220"
                  height="48"
                  rx="4"
                  fill={nodeId === 'action-1' ? '#D97706' : '#FEF3C7'}
                  stroke="#D97706"
                  strokeWidth="2.5"
                />
                <text
                  x="270"
                  y="335"
                  textAnchor="middle"
                  fontSize="14"
                  fontWeight="700"
                  fill={nodeId === 'action-1' ? '#FFFFFF' : '#78350F'}
                >
                  {scenario.action1Label}
                </text>
              </g>

              {/* Node: Action 2 (Equal-Width Flowgorithm Process Rectangle rx=4) */}
              <g onClick={() => onJumpToNode('action-2')} className="cursor-pointer">
                <rect
                  x="160"
                  y="372"
                  width="220"
                  height="48"
                  rx="4"
                  fill={nodeId === 'action-2' ? '#D97706' : '#FEF3C7'}
                  stroke="#D97706"
                  strokeWidth="2.5"
                />
                <text
                  x="270"
                  y="401"
                  textAnchor="middle"
                  fontSize="14"
                  fontWeight="700"
                  fill={nodeId === 'action-2' ? '#FFFFFF' : '#78350F'}
                >
                  {scenario.action2Label}
                </text>
              </g>

              {/* Node: Дуусах (Flowgorithm Purple Capsule) */}
              <g onClick={() => onJumpToNode('end')} className="cursor-pointer">
                <rect
                  x="430"
                  y="296"
                  width="150"
                  height="46"
                  rx="23"
                  fill={nodeId === 'end' ? '#7C3AED' : '#EDE9FE'}
                  stroke="#7C3AED"
                  strokeWidth="2.5"
                />
                <text
                  x="505"
                  y="324"
                  textAnchor="middle"
                  fontSize="15"
                  fontWeight="700"
                  fill={nodeId === 'end' ? '#FFFFFF' : '#3B0764'}
                >
                  Дуусах
                </text>
              </g>

              {/* Animated Orb */}
              <motion.circle
                r={10}
                fill={orbPos.color}
                stroke="#FFFFFF"
                strokeWidth="3"
                animate={{cx: orbPos.x, cy: orbPos.y}}
                transition={{duration: 0.45, ease: [0.16, 1, 0.3, 1]}}
              />
            </svg>
          </div>

          {/* Right: Concrete Side-by-Side Comparison + Visual Cup */}
          <div className="md:col-span-5 rounded-xl bg-slate-50 border border-slate-200 p-4 flex flex-col justify-between gap-3">
            {/* Explicit Comparison Box ("Юуг юутай жишиж байна вэ?") */}
            <div
              className={`rounded-lg border p-3 transition-colors ${
                isComparingNow
                  ? 'bg-violet-50 border-violet-300'
                  : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 mb-2">
                <span className="inline-flex items-center gap-1">
                  <Scale className="w-3.5 h-3.5 text-violet-600" />
                  Бодит жиших алхам
                </span>
                <span
                  className={`font-mono ${
                    conditionResult === 'false'
                      ? 'text-emerald-700'
                      : conditionResult === 'true'
                      ? 'text-violet-700'
                      : 'text-slate-500'
                  }`}
                >
                  {conditionResult === 'true'
                    ? 'Тийм (Давтана)'
                    : conditionResult === 'false'
                    ? 'Үгүй (Зогсоно)'
                    : 'Бэлэн'}
                </span>
              </div>

              <div className="grid grid-cols-11 items-center gap-1 text-center">
                <div className="col-span-5 rounded-md bg-slate-50 border border-slate-200 p-2">
                  <div className="text-[10px] text-slate-500 truncate">
                    Одоогийн
                  </div>
                  <div className="text-sm font-mono font-bold text-slate-900 tabular-nums mt-0.5">
                    {currentValueLabel}
                  </div>
                </div>

                <div className="col-span-1 text-base font-mono font-bold text-violet-700">
                  {iteration < targetCount ? '<' : '='}
                </div>

                <div className="col-span-5 rounded-md bg-emerald-50/70 border border-emerald-200 p-2">
                  <div className="text-[10px] text-emerald-800 truncate">
                    Жишиг зорилт
                  </div>
                  <div className="text-sm font-mono font-bold text-emerald-900 tabular-nums mt-0.5">
                    {targetValueLabel}
                  </div>
                </div>
              </div>
            </div>

            {/* Visual Progress Graphic */}
            {scenario.visualType === 'tea' && (
              <div className="relative flex flex-col items-center justify-center my-1">
                <svg viewBox="0 0 210 165" className="w-44 h-36" aria-hidden="true">
                  <defs>
                    <clipPath id="teaCupClip">
                      <path d="M 38 62 L 132 62 L 122 128 Q 119 140 85 140 Q 51 140 48 128 Z" />
                    </clipPath>
                  </defs>

                  {/* Steam when hot/done */}
                  {iteration > 0 && (
                    <g opacity={nodeId === 'end' ? 1 : 0.65}>
                      <motion.path
                        d="M 65 48 Q 55 32 68 18"
                        fill="none"
                        stroke="#94A3B8"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        animate={{y: [0, -8, 0], opacity: [0.3, 0.9, 0.3]}}
                        transition={{duration: 1.5, repeat: Infinity}}
                      />
                      <motion.path
                        d="M 88 45 Q 78 26 92 12"
                        fill="none"
                        stroke="#94A3B8"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        animate={{y: [0, -10, 0], opacity: [0.3, 1, 0.3]}}
                        transition={{duration: 1.7, delay: 0.2, repeat: Infinity}}
                      />
                      <motion.path
                        d="M 110 48 Q 100 32 113 18"
                        fill="none"
                        stroke="#94A3B8"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        animate={{y: [0, -8, 0], opacity: [0.3, 0.9, 0.3]}}
                        transition={{duration: 1.5, delay: 0.4, repeat: Infinity}}
                      />
                    </g>
                  )}

                  {/* Water Pour Stream during action-1 */}
                  {nodeId === 'action-1' && scenario.id !== 'tea-dissolve' && (
                    <motion.rect
                      x="81"
                      y="8"
                      width="8"
                      height="70"
                      rx="4"
                      fill="#38BDF8"
                      initial={{opacity: 0, scaleY: 0.4}}
                      animate={{opacity: [0.6, 1, 0.6], scaleY: 1}}
                      transition={{duration: 0.5, repeat: Infinity}}
                    />
                  )}

                  {/* Cup Handle */}
                  <path
                    d="M 130 74 Q 154 74 154 96 Q 154 118 126 118"
                    fill="none"
                    stroke="#CBD5E1"
                    strokeWidth="9"
                    strokeLinecap="round"
                  />

                  {/* Tea Liquid inside clipped cup */}
                  <g clipPath="url(#teaCupClip)">
                    <rect x="35" y="60" width="100" height="84" fill="#F1F5F9" />
                    <motion.rect
                      x="35"
                      width="100"
                      height="85"
                      fill={
                        scenario.id === 'tea-dissolve'
                          ? iteration === 0
                            ? '#FEF3C7'
                            : iteration < targetCount
                            ? '#F59E0B'
                            : '#B45309'
                          : '#D97706'
                      }
                      animate={{
                        y:
                          scenario.id === 'tea-dissolve'
                            ? 70
                            : 140 - fillRatio * 74,
                      }}
                      transition={{duration: 0.45, ease: [0.16, 1, 0.3, 1]}}
                    />
                    {/* Undissolved sugar crystals at bottom for tea-dissolve */}
                    {scenario.id === 'tea-dissolve' && iteration < targetCount && (
                      <g opacity={1 - iteration / targetCount}>
                        <circle cx="72" cy="133" r="3" fill="#FFFFFF" />
                        <circle cx="84" cy="135" r="3.5" fill="#FFFFFF" />
                        <circle cx="96" cy="132" r="3" fill="#FFFFFF" />
                      </g>
                    )}
                  </g>

                  {/* Target Reference Dashed Line (Жишиг түвшин) */}
                  <line
                    x1="32"
                    y1="66"
                    x2="162"
                    y2="66"
                    stroke="#059669"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                  />
                  <text
                    x="166"
                    y="70"
                    fontSize="10.5"
                    fontWeight="700"
                    fill="#047857"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {targetValueLabel}
                  </text>

                  {/* Cup Outline */}
                  <path
                    d="M 38 62 L 132 62 L 122 128 Q 119 140 85 140 Q 51 140 48 128 Z"
                    fill="none"
                    stroke="#64748B"
                    strokeWidth="4"
                    strokeLinejoin="round"
                  />

                  {/* Spoon stirring during action-2 */}
                  {nodeId === 'action-2' && (
                    <motion.g
                      animate={{x: [-14, 14, -14]}}
                      transition={{duration: 0.55, repeat: Infinity, ease: 'easeInOut'}}
                    >
                      <line
                        x1="85"
                        y1="26"
                        x2="85"
                        y2="108"
                        stroke="#475569"
                        strokeWidth="5"
                        strokeLinecap="round"
                      />
                    </motion.g>
                  )}

                  {/* Saucer */}
                  <ellipse cx="85" cy="147" rx="56" ry="7" fill="#CBD5E1" />
                </svg>
              </div>
            )}

            {scenario.visualType === 'steps' && (
              <div className="w-full flex flex-col items-center justify-center gap-2 my-2">
                <div className="flex items-end gap-1.5 h-28">
                  {Array.from({length: targetCount}).map((_, idx) => {
                    const stepNum = idx + 1;
                    const done = iteration >= stepNum;
                    const active =
                      activePass === stepNum &&
                      (nodeId === 'action-1' || nodeId === 'action-2');
                    return (
                      <div
                        key={stepNum}
                        style={{height: `${32 + stepNum * 16}%`}}
                        className={`w-8 rounded-t-md border transition-colors flex items-start justify-center pt-1 text-[11px] font-mono font-bold ${
                          done
                            ? 'bg-emerald-500 border-emerald-600 text-white'
                            : active
                            ? 'bg-amber-400 border-amber-500 text-slate-900'
                            : 'bg-white border-slate-300 text-slate-400'
                        }`}
                      >
                        {stepNum}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {scenario.visualType === 'water' && (
              <div className="w-full flex items-center justify-center gap-2.5 my-2 min-h-[112px]">
                {Array.from({length: targetCount}).map((_, idx) => {
                  const num = idx + 1;
                  const watered = iteration >= num;
                  const active = activePass === num && nodeId === 'action-1';
                  return (
                    <motion.div
                      key={num}
                      animate={{scale: active ? 1.12 : 1}}
                      className="flex flex-col items-center gap-1"
                    >
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center border-2 text-xs font-bold transition-colors ${
                          watered
                            ? 'bg-emerald-100 border-emerald-500 text-emerald-800'
                            : active
                            ? 'bg-sky-100 border-sky-500 text-sky-800'
                            : 'bg-white border-slate-300 text-slate-400'
                        }`}
                      >
                        {num}
                      </div>
                      <span className="text-[10px] font-medium text-slate-500">
                        {watered ? 'Усалсан' : active ? 'Усалж буй' : 'Хүлээж буй'}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            )}

            {/* Iteration progress bar */}
            <div className="w-full flex items-center justify-center gap-1.5 pt-2 border-t border-slate-200/80">
              {Array.from({length: targetCount}).map((_, idx) => {
                const done = iteration >= idx + 1;
                return (
                  <span
                    key={idx}
                    className={`h-2 flex-1 rounded-full transition-colors ${
                      done ? 'bg-emerald-500' : 'bg-slate-200'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Pseudocode & Status Strip */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="font-mono text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5">
            <span className="font-semibold text-violet-700">ДАВТАХ</span> ({scenario.conditionTemplate(targetCount)}){' '}
            <span className="font-semibold text-amber-700">ХИЙХ:</span> {scenario.action1Label} →{' '}
            {scenario.action2Label}
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold">
            {nodeId === 'end' ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-700">
                <CheckCircle2 className="w-4 h-4" />
                {scenario.endOutcome}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-sky-700">
                <RotateCw className="w-3.5 h-3.5" />
                {activePass > 0
                  ? `${activePass}-р давталт (${currentValueLabel} / ${targetValueLabel})`
                  : 'Эхлэхэд бэлэн'}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
