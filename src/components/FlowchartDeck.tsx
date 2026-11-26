import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Repeat,
  Volume2,
  VolumeX,
  ArrowDown,
  ArrowUp,
  Plus,
  Trash2,
  Undo2,
  CheckCircle2,
} from 'lucide-react';
import {
  DIRECTION_LABELS,
  LESSON_TIMELINE,
  type AlgorithmBlock,
  type CommandType,
  type Direction,
  type RobotPosition,
  type StageMode,
} from '../types/algorithm';
import {FlowConnector, FlowgorithmBlock} from './FlowgorithmBlock';
import {VerbalAlgorithmCard, type VerbalLine} from './VerbalAlgorithmCard';

interface FlowchartDeckProps {
  stageMode: StageMode;
  activePhase: number; // 0..4 for living image, or 0..commands.length+1 for simulator
  isPlaying: boolean;
  speed: number;
  loop: boolean;
  soundEnabled: boolean;
  customMode: boolean;
  commands: AlgorithmBlock[];
  startPosition: RobotPosition;
  goalPosition: {col: number; row: number};
  onTogglePlay: () => void;
  onStepPrev: () => void;
  onStepNext: () => void;
  onReset: () => void;
  onSelectPhase: (phase: number) => void;
  onChangeSpeed: (speed: number) => void;
  onToggleLoop: () => void;
  onToggleSound: () => void;
  onToggleCustomMode: (custom: boolean) => void;
  onAddCommand: (type: CommandType) => void;
  onRemoveCommand: (id: string) => void;
  onMoveCommand?: (id: string, dir: -1 | 1) => void;
  onChangeStart?: (pos: RobotPosition) => void;
  onRestoreLessonCommands: () => void;
}

const SPEED_OPTIONS = [0.5, 1, 1.5, 2];
const GRID_ROWS = 4;

export function FlowchartDeck({
  stageMode,
  activePhase,
  isPlaying,
  speed,
  loop,
  soundEnabled,
  customMode,
  commands,
  startPosition,
  goalPosition,
  onTogglePlay,
  onStepPrev,
  onStepNext,
  onReset,
  onSelectPhase,
  onChangeSpeed,
  onToggleLoop,
  onToggleSound,
  onToggleCustomMode,
  onAddCommand,
  onRemoveCommand,
  onMoveCommand,
  onChangeStart,
  onRestoreLessonCommands,
}: FlowchartDeckProps) {
  const isCustomSimulator = stageMode === 'simulator' && customMode;
  const totalPhases = isCustomSimulator ? commands.length + 2 : LESSON_TIMELINE.length;

  const startX = startPosition.col + 1;
  const startY = GRID_ROWS - startPosition.row;
  const goalX = goalPosition.col + 1;
  const goalY = GRID_ROWS - goalPosition.row;
  const startDirLabel = DIRECTION_LABELS[startPosition.dir];

  const currentConceptTitle = isCustomSimulator
    ? activePhase === 0
      ? 'Эхлэл ба Оруулах утга'
      : activePhase === commands.length + 1
        ? 'Төгсгөл — Үр дүн гаргах'
        : `${activePhase}. ${commands[activePhase - 1]?.label ?? ''}`
    : LESSON_TIMELINE[Math.min(activePhase, LESSON_TIMELINE.length - 1)].title;

  const currentConceptSubtitle = isCustomSimulator
    ? activePhase === 0
      ? `Оруулах утга: Роботын гарааны цэг (${startX}, ${startY}), чиглэл — ${startDirLabel}.`
      : activePhase === commands.length + 1
        ? `Зохиосон шугаман алгоритмын бүх алхам дарааллаар биелж (${goalX}, ${goalY}) зорилтод чиглэлээ.`
        : commands[activePhase - 1]?.description ?? ''
    : LESSON_TIMELINE[Math.min(activePhase, LESSON_TIMELINE.length - 1)].subtitle;

  return (
    <aside className="flex flex-col gap-5">
      {/* Playback & Speed Controls Card */}
      <section className="rounded-xl bg-white border border-slate-200 p-5 shadow-xs flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-slate-900">
            Хөдөлгөөний удирдлага
          </h2>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleLoop}
              title={loop ? 'Давталтыг унтраах' : 'Давтаж тоглуулах'}
              aria-pressed={loop}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                loop
                  ? 'bg-sky-50 border-sky-200 text-sky-700'
                  : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              <Repeat className="w-3.5 h-3.5" />
              Давтах
            </button>
            <button
              type="button"
              onClick={onToggleSound}
              title={soundEnabled ? 'Дууг хаах' : 'Дууг нээх'}
              aria-pressed={soundEnabled}
              className={`inline-flex items-center justify-center w-8 h-8 rounded-lg border transition-colors cursor-pointer ${
                soundEnabled
                  ? 'bg-sky-50 border-sky-200 text-sky-700'
                  : 'bg-white border-slate-200 text-slate-500 hover:text-slate-900'
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Primary Play / Step Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onTogglePlay}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            {isPlaying ? (
              <>
                <Pause className="w-4 h-4" />
                Түр зогсоох
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                Тоглуулах
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onStepPrev}
            disabled={activePhase <= 0}
            title="Өмнөх алхам"
            aria-label="Өмнөх алхам"
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onStepNext}
            disabled={activePhase >= totalPhases - 1}
            title="Дараагийн алхам"
            aria-label="Дараагийн алхам"
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <SkipForward className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onReset}
            title="Дахин эхлүүлэх"
            aria-label="Дахин эхлүүлэх"
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Speed Segmented Control */}
        <div className="flex items-center justify-between gap-3 pt-1 border-t border-slate-100">
          <span className="text-xs font-medium text-slate-600">
            Хурд: <span className="font-mono tabular-nums text-slate-900">{speed}x</span>
          </span>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {SPEED_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => onChangeSpeed(opt)}
                className={`px-2.5 py-1 rounded-md text-xs font-mono tabular-nums transition-colors cursor-pointer ${
                  speed === opt
                    ? 'bg-white text-slate-900 font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt}x
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Active Step Annotation */}
      <section className="rounded-xl bg-white border border-slate-200 p-5 shadow-xs flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-xs text-slate-500 font-mono tabular-nums">
          <span>Одоогийн алхам</span>
          <span>
            {activePhase + 1} / {totalPhases}
          </span>
        </div>
        <h3 className="text-base font-semibold text-slate-900">
          {currentConceptTitle}
        </h3>
        <p className="text-sm text-slate-600 leading-relaxed">
          {currentConceptSubtitle}
        </p>
      </section>

      {/* Synchronized Flowchart (Алгоритмын үйлдлийн дараалал) */}
      <section className="rounded-xl bg-white border border-slate-200 p-5 shadow-xs flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-slate-900">
            Алгоритмын бүдүүвч
          </h2>
          {stageMode === 'simulator' && (
            <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => onToggleCustomMode(false)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  !customMode
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Үндсэн
              </button>
              <button
                type="button"
                onClick={() => onToggleCustomMode(true)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  customMode
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Өөрөө зохиох
              </button>
            </div>
          )}
        </div>

        {/* Editable Input Value Panel in Custom Simulator Mode */}
        {isCustomSimulator && onChangeStart && (
          <div className="rounded-lg bg-sky-50/70 border border-sky-200 p-3 flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-sky-900">
                ▱ Оруулах утга (Гараа)
              </span>
              <span className="font-mono text-sky-700 tabular-nums">
                ({startX}, {startY}) · {startDirLabel}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <label className="flex flex-col gap-1 text-[11px] font-medium text-slate-600">
                X (1–6)
                <input
                  type="number"
                  min={1}
                  max={6}
                  value={startX}
                  onChange={(e) => {
                    const nextX = Math.max(1, Math.min(6, Number(e.target.value) || 1));
                    onChangeStart({...startPosition, col: nextX - 1});
                  }}
                  className="h-8 px-2 rounded-md border border-slate-200 bg-white text-xs font-mono font-semibold text-slate-900 tabular-nums"
                />
              </label>
              <label className="flex flex-col gap-1 text-[11px] font-medium text-slate-600">
                Y (1–4)
                <input
                  type="number"
                  min={1}
                  max={4}
                  value={startY}
                  onChange={(e) => {
                    const nextY = Math.max(1, Math.min(4, Number(e.target.value) || 1));
                    onChangeStart({...startPosition, row: GRID_ROWS - nextY});
                  }}
                  className="h-8 px-2 rounded-md border border-slate-200 bg-white text-xs font-mono font-semibold text-slate-900 tabular-nums"
                />
              </label>
              <label className="flex flex-col gap-1 text-[11px] font-medium text-slate-600">
                Чиглэл
                <select
                  value={startPosition.dir}
                  onChange={(e) =>
                    onChangeStart({...startPosition, dir: e.target.value as Direction})
                  }
                  className="h-8 px-1.5 rounded-md border border-slate-200 bg-white text-xs font-semibold text-slate-900"
                >
                  <option value="N">Хойд ↑</option>
                  <option value="E">Баруун →</option>
                  <option value="S">Өмнөд ↓</option>
                  <option value="W">Зүүн ←</option>
                </select>
              </label>
            </div>
          </div>
        )}

        {/* Flowgorithm-Aligned Flowchart Spine */}
        <div className="flex flex-col items-stretch gap-0.5">
          {/* Start Node */}
          <div className="flex items-center gap-1.5">
            <div className="flex-1 min-w-0">
              <FlowgorithmBlock
                kind="terminator"
                label="Эхлэл"
                active={activePhase === 0}
                onClick={() => onSelectPhase(0)}
              />
            </div>
            {isCustomSimulator && <div className="w-[104px] shrink-0" aria-hidden="true" />}
          </div>

          <div className="flex items-center gap-1.5">
            <div className="flex-1 min-w-0">
              <FlowConnector active={activePhase >= 0} tone="sky" height={16} />
            </div>
            {isCustomSimulator && <div className="w-[104px] shrink-0" aria-hidden="true" />}
          </div>

          {/* Explicit Input Block (Flowgorithm Blue Parallelogram) */}
          <div className="flex items-center gap-1.5">
            <div className="flex-1 min-w-0">
              <FlowgorithmBlock
                kind="input"
                label={`Оруулах: (${startX}, ${startY}), ${startDirLabel}`}
                active={activePhase === 0}
                onClick={() => onSelectPhase(0)}
              />
            </div>
            {isCustomSimulator && <div className="w-[104px] shrink-0" aria-hidden="true" />}
          </div>

          <div className="flex items-center gap-1.5">
            <div className="flex-1 min-w-0">
              <FlowConnector active={activePhase >= 1} tone="sky" height={16} />
            </div>
            {isCustomSimulator && <div className="w-[104px] shrink-0" aria-hidden="true" />}
          </div>

          {/* Command Blocks (Flowgorithm Process Rectangles) */}
          {commands.map((cmd, idx) => {
            const phaseIdx = idx + 1;
            const isActive = activePhase === phaseIdx;
            const isCompleted = activePhase > phaseIdx;

            return (
              <div key={cmd.id} className="w-full flex flex-col gap-0.5">
                <div className="w-full flex items-center gap-1.5">
                  <div className="flex-1 min-w-0">
                    <FlowgorithmBlock
                      kind="process"
                      stepNumber={`${idx + 1}.`}
                      label={cmd.label}
                      active={isActive}
                      onClick={() => onSelectPhase(phaseIdx)}
                      rightBadge={
                        isCompleted ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                        ) : undefined
                      }
                    />
                  </div>

                  {isCustomSimulator && (
                    <div className="w-[104px] flex items-center justify-end gap-1 shrink-0">
                      {onMoveCommand && (
                        <>
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => onMoveCommand(cmd.id, -1)}
                            aria-label={`${cmd.label} дээш зөөх`}
                            className="inline-flex items-center justify-center w-8 h-9 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-35 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === commands.length - 1}
                            onClick={() => onMoveCommand(cmd.id, 1)}
                            aria-label={`${cmd.label} доош зөөх`}
                            className="inline-flex items-center justify-center w-8 h-9 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-35 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                      {commands.length > 1 ? (
                        <button
                          type="button"
                          onClick={() => onRemoveCommand(cmd.id)}
                          aria-label={`${cmd.label} устгах`}
                          className="inline-flex items-center justify-center w-8 h-9 rounded-lg border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200 hover:bg-red-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <div className="w-8 shrink-0" aria-hidden="true" />
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <div className="flex-1 min-w-0">
                    <FlowConnector active={activePhase > phaseIdx} tone="sky" height={16} />
                  </div>
                  {isCustomSimulator && <div className="w-[104px] shrink-0" aria-hidden="true" />}
                </div>
              </div>
            );
          })}

          {/* Output Block (Flowgorithm Emerald Parallelogram) */}
          <div className="flex items-center gap-1.5">
            <div className="flex-1 min-w-0">
              <FlowgorithmBlock
                kind="output"
                label={`Хэвлэх: Туг (${goalX}, ${goalY})`}
                active={activePhase === commands.length + 1}
                onClick={() => onSelectPhase(commands.length + 1)}
              />
            </div>
            {isCustomSimulator && <div className="w-[104px] shrink-0" aria-hidden="true" />}
          </div>

          <div className="flex items-center gap-1.5">
            <div className="flex-1 min-w-0">
              <FlowConnector
                active={activePhase === commands.length + 1}
                tone="emerald"
                height={16}
              />
            </div>
            {isCustomSimulator && <div className="w-[104px] shrink-0" aria-hidden="true" />}
          </div>

          {/* End Node */}
          <div className="flex items-center gap-1.5">
            <div className="flex-1 min-w-0">
              <FlowgorithmBlock
                kind="terminator"
                label="Төгсгөл"
                active={activePhase === commands.length + 1}
                onClick={() => onSelectPhase(commands.length + 1)}
              />
            </div>
            {isCustomSimulator && <div className="w-[104px] shrink-0" aria-hidden="true" />}
          </div>
        </div>

        {/* Custom Algorithm Builder Palette */}
        {isCustomSimulator && (
          <div className="pt-4 mt-1 border-t border-slate-100 flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">
                Команд нэмэх ({commands.length}/8)
              </span>
              <button
                type="button"
                onClick={onRestoreLessonCommands}
                className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 hover:text-sky-900 cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5" />
                Хичээлийн эх хувь
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={commands.length >= 8}
                onClick={() => onAddCommand('FORWARD_1')}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-sky-200 bg-sky-50 hover:bg-sky-100 text-xs font-medium text-sky-900 disabled:opacity-40 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Урагш 1
              </button>
              <button
                type="button"
                disabled={commands.length >= 8}
                onClick={() => onAddCommand('FORWARD_3')}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-sky-200 bg-sky-50 hover:bg-sky-100 text-xs font-medium text-sky-900 disabled:opacity-40 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Урагш 3
              </button>
              <button
                type="button"
                disabled={commands.length >= 8}
                onClick={() => onAddCommand('TURN_RIGHT')}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-violet-200 bg-violet-50 hover:bg-violet-100 text-xs font-medium text-violet-900 disabled:opacity-40 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Баруун 90°
              </button>
              <button
                type="button"
                disabled={commands.length >= 8}
                onClick={() => onAddCommand('TURN_LEFT')}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-teal-200 bg-teal-50 hover:bg-teal-100 text-xs font-medium text-teal-900 disabled:opacity-40 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Зүүн 90°
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Synchronized Verbal Algorithm (Үгэн алгоритм) */}
      <VerbalAlgorithmCard
        subtitle="Шугаман"
        lines={[
          {
            id: 'verbal-start',
            stepNumber: '1.',
            text: 'Эхлэх',
            isActive: activePhase === 0,
            tone: 'emerald',
            onClick: () => onSelectPhase(0),
          },
          {
            id: 'verbal-input',
            stepNumber: '2.',
            text: `Оруулах: Гарааны цэг (${startX}, ${startY}), чиглэл — ${startDirLabel}`,
            isActive: activePhase === 0,
            tone: 'sky',
            onClick: () => onSelectPhase(0),
          },
          ...commands.map((cmd, idx): VerbalLine => {
            const p = idx + 1;
            const verb =
              cmd.type === 'FORWARD_3'
                ? 'Урагш 3 алхам явах'
                : cmd.type === 'FORWARD_1'
                  ? 'Урагш 1 алхам явах'
                  : cmd.type === 'TURN_RIGHT'
                    ? 'Баруун тийш 90° эргэх'
                    : 'Зүүн тийш 90° эргэх';
            return {
              id: `verbal-${cmd.id}`,
              stepNumber: `${idx + 3}.`,
              text: verb,
              isActive: activePhase === p,
              tone: cmd.colorScheme === 'purple' ? 'violet' : 'sky',
              onClick: () => onSelectPhase(p),
            };
          }),
          {
            id: 'verbal-output',
            stepNumber: `${commands.length + 3}.`,
            text: `Хэвлэх / Үр дүн: Туг (${goalX}, ${goalY}) байрлалд хүрэх`,
            isActive: activePhase === commands.length + 1,
            tone: 'emerald',
            onClick: () => onSelectPhase(commands.length + 1),
          },
          {
            id: 'verbal-end',
            stepNumber: `${commands.length + 4}.`,
            text: 'Төгсгөл',
            isActive: activePhase === commands.length + 1,
            tone: 'emerald',
            onClick: () => onSelectPhase(commands.length + 1),
          },
        ]}
      />
    </aside>
  );
}
