import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Repeat,
  Volume2,
  VolumeX,
  CornerUpLeft,
} from 'lucide-react';
import type {
  LoopFrame,
  LoopNodeId,
  LoopScenario,
  StageMode,
} from '../types/algorithm';
import {FlowConnector, FlowgorithmBlock} from './FlowgorithmBlock';
import {VerbalAlgorithmCard} from './VerbalAlgorithmCard';

interface LoopDeckProps {
  stageMode: StageMode;
  currentFrame: LoopFrame;
  totalFrames: number;
  isPlaying: boolean;
  speed: number;
  loop: boolean;
  soundEnabled: boolean;
  targetCount: number;
  scenario: LoopScenario;
  onTogglePlay: () => void;
  onStepPrev: () => void;
  onStepNext: () => void;
  onReset: () => void;
  onJumpToNode: (nodeId: LoopNodeId) => void;
  onChangeSpeed: (speed: number) => void;
  onToggleLoop: () => void;
  onToggleSound: () => void;
  onChangeTargetCount: (count: number) => void;
}

const SPEED_OPTIONS = [0.5, 1, 1.5, 2];

export function LoopDeck({
  stageMode,
  currentFrame,
  totalFrames,
  isPlaying,
  speed,
  loop,
  soundEnabled,
  targetCount,
  scenario,
  onTogglePlay,
  onStepPrev,
  onStepNext,
  onReset,
  onJumpToNode,
  onChangeSpeed,
  onToggleLoop,
  onToggleSound,
  onChangeTargetCount,
}: LoopDeckProps) {
  const {index, nodeId, iteration, conditionResult} = currentFrame;

  return (
    <aside className="flex flex-col gap-5">
      {/* Playback Controls */}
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
            disabled={index <= 0}
            aria-label="Өмнөх алхам"
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onStepNext}
            disabled={index >= totalFrames - 1}
            aria-label="Дараагийн алхам"
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <SkipForward className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onReset}
            aria-label="Дахин эхлүүлэх"
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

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

      {/* Concrete Comparison Step & Counter */}
      <section className="rounded-xl bg-white border border-slate-200 p-5 shadow-xs flex flex-col gap-3">
        <div className="flex items-center justify-between text-xs">
          <span className="text-sm font-semibold text-slate-900">
            Юутай жиших вэ? (Жиших алхам)
          </span>
          <span className="font-mono font-semibold text-sky-700 tabular-nums">
            {currentFrame.currentValueLabel} / {currentFrame.targetValueLabel}
          </span>
        </div>

        <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 flex flex-col gap-1.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500">Шалгах зүйл:</span>
            <span className="font-medium text-slate-800 text-right">
              {scenario.compareSubject}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500">Жиших утга:</span>
            <span className="font-medium text-emerald-800 text-right">
              {scenario.compareReference}
            </span>
          </div>
          <div className="pt-1.5 mt-0.5 border-t border-slate-200/80 flex items-center justify-between gap-2">
            <span className="text-slate-500">Одоогийн жишилт:</span>
            <span className="font-mono font-semibold text-violet-700 tabular-nums">
              {currentFrame.comparisonFormula}
            </span>
          </div>
        </div>

        {/* Visual Progress Bar */}
        <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full bg-sky-600 transition-all duration-300"
            style={{width: `${(iteration / targetCount) * 100}%`}}
          />
        </div>

        {stageMode === 'simulator' ? (
          <div className="flex flex-col gap-2 pt-1">
            <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
              <label htmlFor="loop-count-number" className="font-medium">
                ▱ Оруулах утга (N):
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="loop-count-number"
                  type="number"
                  min={1}
                  max={5}
                  value={targetCount}
                  onChange={(e) => {
                    const val = Math.max(1, Math.min(5, Number(e.target.value) || 1));
                    onChangeTargetCount(val);
                  }}
                  className="w-14 h-8 px-2 rounded-md border border-slate-300 bg-white font-mono text-xs font-bold text-slate-900 text-right tabular-nums"
                />
                <span className="font-mono text-slate-600">{scenario.unitLabel}</span>
              </div>
            </div>
            <input
              id="loop-count-slider"
              type="range"
              min={1}
              max={5}
              step={1}
              value={targetCount}
              onChange={(e) => onChangeTargetCount(Number(e.target.value))}
              aria-label="Давталтын тооны гулсуур"
              className="w-full accent-sky-600 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400 tabular-nums">
              <span>1</span>
              <span>2</span>
              <span className="text-slate-700 font-semibold">3</span>
              <span>4</span>
              <span>5</span>
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-500">
            Оруулах N утгыг өөрчлөх, уусалт болон аяганы хэмжээг турших бол «Симулятор» горим руу шилжинэ үү.
          </p>
        )}
      </section>

      {/* Active Step Annotation */}
      <section className="rounded-xl bg-white border border-slate-200 p-5 shadow-xs flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-xs text-slate-500 font-mono tabular-nums">
          <span>Алхмын тайлбар</span>
          <span>
            {index + 1} / {totalFrames}
          </span>
        </div>
        <h3 className="text-base font-semibold text-slate-900">
          {currentFrame.title}
        </h3>
        <p className="text-sm text-slate-600 leading-relaxed">
          {currentFrame.subtitle}
        </p>
      </section>

      {/* Synchronized Flowgorithm Loop Sequence Overview */}
      <section className="rounded-xl bg-white border border-slate-200 p-5 shadow-xs flex flex-col items-stretch gap-0.5">
        <h2 className="text-sm font-semibold text-slate-900 mb-2">
          Давталтын бүтэц (Flowgorithm)
        </h2>

        <FlowgorithmBlock
          kind="terminator"
          label="Эхлэл"
          active={nodeId === 'start'}
          onClick={() => onJumpToNode('start')}
          compact
        />

        <FlowConnector active={nodeId !== 'start'} tone="sky" height={14} />

        <FlowgorithmBlock
          kind="input"
          label={`Оруулах: N = ${targetCount} ${scenario.unitLabel}`}
          active={nodeId === 'input'}
          onClick={() => onJumpToNode('input')}
          compact
        />

        <FlowConnector
          active={nodeId !== 'start' && nodeId !== 'input'}
          tone="sky"
          height={14}
        />

        <FlowgorithmBlock
          kind="condition"
          label={scenario.conditionTemplate(targetCount)}
          active={nodeId === 'condition'}
          onClick={() => onJumpToNode('condition')}
        />

        <FlowConnector
          active={nodeId === 'action-1' || nodeId === 'action-2'}
          tone="amber"
          height={14}
        />

        <div className="w-full grid grid-cols-12 gap-2 items-stretch">
          <div className="col-span-9 flex flex-col items-stretch gap-0.5">
            <FlowgorithmBlock
              kind="process"
              stepNumber="1."
              label={scenario.action1Label}
              active={nodeId === 'action-1'}
              onClick={() => onJumpToNode('action-1')}
              compact
            />
            <FlowConnector
              active={nodeId === 'action-2' || nodeId === 'loop-back'}
              tone="amber"
              height={12}
            />
            <FlowgorithmBlock
              kind="process"
              stepNumber="2."
              label={scenario.action2Label}
              active={nodeId === 'action-2'}
              onClick={() => onJumpToNode('action-2')}
              compact
            />
          </div>

          <button
            type="button"
            onClick={() => onJumpToNode('loop-back')}
            title="Давталтын буцах сум"
            className={`col-span-3 rounded border-2 flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-all cursor-pointer ${
              nodeId === 'loop-back'
                ? 'bg-sky-600 border-sky-800 text-white shadow-xs'
                : 'bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <CornerUpLeft className="w-4 h-4" />
            <span>Буцах</span>
          </button>
        </div>

        <FlowConnector
          active={nodeId === 'end' || conditionResult === 'false'}
          tone="emerald"
          height={16}
        />

        <FlowgorithmBlock
          kind="terminator"
          label="Дуусах (Үгүй үед)"
          active={nodeId === 'end'}
          onClick={() => onJumpToNode('end')}
          compact
        />
      </section>

      {/* Synchronized Verbal Algorithm (Үгэн алгоритм) */}
      <VerbalAlgorithmCard
        subtitle="Давталттай"
        lines={[
          {
            id: 'l-start',
            stepNumber: '1.',
            text: `Эхлэх (${scenario.compareSubject} = ${scenario.formatCurrent(0, targetCount)})`,
            isActive: nodeId === 'start',
            tone: 'sky',
            onClick: () => onJumpToNode('start'),
          },
          {
            id: 'l-input',
            stepNumber: '2.',
            text: `Оруулах: N = ${targetCount} (${scenario.formatTarget(targetCount)})`,
            isActive: nodeId === 'input',
            tone: 'sky',
            onClick: () => onJumpToNode('input'),
          },
          {
            id: 'l-cond',
            stepNumber: '3.',
            text: `Хэрэв «${scenario.conditionTemplate(targetCount)}» нөхцөл үнэн бол давтах:`,
            isActive: nodeId === 'condition',
            tone: conditionResult === 'false' ? 'emerald' : 'violet',
            onClick: () => onJumpToNode('condition'),
          },
          {
            id: 'l-a1',
            stepNumber: '3.1',
            text: `${scenario.action1Label}`,
            indent: true,
            isActive: nodeId === 'action-1',
            tone: 'amber',
            onClick: () => onJumpToNode('action-1'),
          },
          {
            id: 'l-a2',
            stepNumber: '3.2',
            text: `${scenario.action2Label}`,
            indent: true,
            isActive: nodeId === 'action-2',
            tone: 'amber',
            onClick: () => onJumpToNode('action-2'),
          },
          {
            id: 'l-back',
            stepNumber: '3.3',
            text: '3-р алхам руу буцаж жишигтэй дахин тулгах',
            indent: true,
            isActive: nodeId === 'loop-back',
            tone: 'sky',
            onClick: () => onJumpToNode('loop-back'),
          },
          {
            id: 'l-end',
            stepNumber: '4.',
            text: `Нөхцөл «Үгүй» болоход Дуусах (${scenario.endOutcome})`,
            isActive: nodeId === 'end',
            tone: 'emerald',
            onClick: () => onJumpToNode('end'),
          },
        ]}
      />
    </aside>
  );
}
