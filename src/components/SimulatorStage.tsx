import {motion} from 'motion/react';
import {CheckCircle2, AlertTriangle, RotateCcw} from 'lucide-react';
import {RobotIllustration} from './RobotIllustration';
import {DIRECTION_LABELS, type Direction, type RobotPosition} from '../types/algorithm';

export const GRID_COLS = 6;
export const GRID_ROWS = 4;

export interface TrailCell {
  col: number;
  row: number;
  dir: Direction;
}

interface SimulatorStageProps {
  robot: RobotPosition;
  trail: TrailCell[];
  goal: {col: number; row: number};
  start: RobotPosition;
  isMoving: boolean;
  isTurning: boolean;
  status: 'idle' | 'running' | 'success' | 'boundary-error' | 'missed-goal';
  customMode: boolean;
  onSetGoal?: (col: number, row: number) => void;
  onReset: () => void;
}

export function SimulatorStage({
  robot,
  trail,
  goal,
  start,
  isMoving,
  isTurning,
  status,
  customMode,
  onSetGoal,
  onReset,
}: SimulatorStageProps) {
  const cellWidthPct = 100 / GRID_COLS;
  const cellHeightPct = 100 / GRID_ROWS;

  return (
    <div className="flex flex-col gap-3">
      {/* Classroom Wooden Desk Frame & White Grid Mat */}
      <div className="relative w-full aspect-[3/2] rounded-xl border border-slate-200 bg-gradient-to-br from-amber-100/80 via-amber-50 to-orange-50/70 p-4 sm:p-6 shadow-sm flex flex-col justify-between overflow-hidden">
        {/* Top Metadata Strip (unboxed, tabular-nums) */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-2 font-medium">
            <span>Шугаман тор</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-sky-700 font-semibold">
              Оруулах: Гараа ({start.col + 1}, {GRID_ROWS - start.row}), {DIRECTION_LABELS[start.dir]}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Одоогийн: ({robot.col + 1}, {GRID_ROWS - robot.row})
            </span>
          </div>
          {customMode && (
            <span className="text-xs text-sky-700 font-medium">
              Аль ч нүдийг дарж тугны байрлалыг өөрчилнө үү
            </span>
          )}
        </div>

        {/* White Classroom Grid Mat */}
        <div className="relative flex-1 my-3 rounded-lg bg-white border-2 border-slate-300 shadow-[0_8px_24px_rgba(15,23,42,0.08)] overflow-hidden">
          {/* Grid Cells */}
          <div
            className="grid w-full h-full"
            style={{
              gridTemplateColumns: `repeat(${GRID_COLS}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${GRID_ROWS}, minmax(0, 1fr))`,
            }}
          >
            {Array.from({length: GRID_ROWS}).map((_, r) =>
              Array.from({length: GRID_COLS}).map((__, c) => {
                const isStart = c === start.col && r === start.row;
                const isGoal = c === goal.col && r === goal.row;
                const visited = trail.some((t) => t.col === c && t.row === r);
                const canClickGoal = customMode && !(c === start.col && r === start.row);

                return (
                  <button
                    key={`${c}-${r}`}
                    type="button"
                    disabled={!canClickGoal}
                    onClick={() => canClickGoal && onSetGoal?.(c, r)}
                    aria-label={`Нүд ${c + 1}-${GRID_ROWS - r}${isGoal ? ' (Барианы туг)' : ''}`}
                    className={`relative border border-slate-200/90 flex items-center justify-center transition-colors ${
                      visited ? 'bg-sky-50/70' : 'bg-white'
                    } ${
                      canClickGoal
                        ? 'hover:bg-sky-50/50 cursor-pointer'
                        : 'cursor-default'
                    }`}
                  >
                    {/* Start marker */}
                    {isStart && (
                      <span className="text-[11px] font-semibold text-slate-400 select-none">
                        Эхлэл
                      </span>
                    )}

                    {/* Trail step arrow indicator */}
                    {visited && !isStart && !(robot.col === c && robot.row === r) && (
                      <svg
                        viewBox="0 0 24 24"
                        className="w-5 h-5 text-sky-500/80"
                        aria-hidden="true"
                      >
                        <circle cx="12" cy="12" r="4" fill="currentColor" />
                      </svg>
                    )}

                    {/* Goal Red Flag */}
                    {isGoal && (
                      <div className="relative flex flex-col items-center justify-center pointer-events-none">
                        {/* Yellow Sparks */}
                        <svg
                          viewBox="0 0 40 20"
                          className={`w-7 h-3.5 -mb-1 ${
                            status === 'success' ? 'animate-spark-pulse' : ''
                          }`}
                          aria-hidden="true"
                        >
                          <line x1="12" y1="16" x2="8" y2="5" stroke="#FACC15" strokeWidth="3" strokeLinecap="round" />
                          <line x1="20" y1="14" x2="20" y2="2" stroke="#FACC15" strokeWidth="3" strokeLinecap="round" />
                          <line x1="28" y1="16" x2="32" y2="5" stroke="#FACC15" strokeWidth="3" strokeLinecap="round" />
                        </svg>
                        {/* Pole + Flag */}
                        <svg viewBox="0 0 48 56" className="w-10 h-11 drop-shadow-sm" aria-hidden="true">
                          <ellipse cx="16" cy="51" rx="9" ry="3.5" fill="#78350F" />
                          <rect x="14" y="6" width="4" height="45" rx="2" fill="#92400E" />
                          <path
                            d="M 18 9 L 44 20 L 18 31 Z"
                            fill="#EF4444"
                            className="animate-flag-wave"
                          />
                        </svg>
                      </div>
                    )}
                  </button>
                );
              }),
            )}
          </div>

          {/* Animated Trail Polyline SVG */}
          {trail.length > 1 && (
            <svg
              viewBox={`0 0 ${GRID_COLS * 100} ${GRID_ROWS * 100}`}
              className="pointer-events-none absolute inset-0 w-full h-full"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <polyline
                fill="none"
                stroke="#0284C7"
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="10 10"
                className="animate-dash-flow"
                points={trail
                  .map((t) => `${t.col * 100 + 50},${t.row * 100 + 50}`)
                  .join(' ')}
              />
            </svg>
          )}

          {/* Moving Robot */}
          <motion.div
            className="pointer-events-none absolute z-10 flex items-center justify-center"
            style={{
              width: `${cellWidthPct}%`,
              height: `${cellHeightPct}%`,
            }}
            animate={{
              left: `${robot.col * cellWidthPct}%`,
              top: `${robot.row * cellHeightPct}%`,
            }}
            transition={{
              duration: 0.42,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            <RobotIllustration
              direction={robot.dir}
              isMoving={isMoving}
              isTurning={isTurning}
              isCelebrating={status === 'success'}
              size={68}
              variant="top-isometric"
            />
          </motion.div>

          {/* Outcome Toast Banner (Accessible Icon + Text — never color-only) */}
          {status === 'success' && (
            <motion.div
              initial={{opacity: 0, y: 12, scale: 0.96}}
              animate={{opacity: 1, y: 0, scale: 1}}
              className="absolute bottom-3 right-3 z-20 flex items-center gap-2.5 rounded-xl bg-white/95 border border-emerald-200 px-4 py-2.5 shadow-md"
            >
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span className="text-sm font-semibold text-slate-900">
                Даалгавар амжилттай гүйцэтгэлээ!
              </span>
            </motion.div>
          )}

          {(status === 'boundary-error' || status === 'missed-goal') && (
            <motion.div
              initial={{opacity: 0, y: 12}}
              animate={{opacity: 1, y: 0}}
              className="absolute bottom-3 right-3 z-20 flex items-center gap-3 rounded-xl bg-white/95 border border-amber-300 px-4 py-2.5 shadow-md"
            >
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
              <span className="text-sm font-medium text-slate-800">
                {status === 'boundary-error'
                  ? 'Робот талбайн хязгаараас хэтэрлээ.'
                  : 'Робот улаан туганд хүрсэнгүй.'}
              </span>
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:text-sky-900 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Шинэчлэх
              </button>
            </motion.div>
          )}
        </div>

        {/* Bottom Legend (clean unboxed text) */}
        <div className="flex items-center justify-between text-xs text-slate-600">
          <span>Дээрээс харсан симуляци · 1 нүд = 1 алхам</span>
          <span className="font-mono tabular-nums">
            Туг: ({goal.col + 1}, {GRID_ROWS - goal.row})
          </span>
        </div>
      </div>
    </div>
  );
}
