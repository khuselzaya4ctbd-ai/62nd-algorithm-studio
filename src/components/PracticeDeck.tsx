import {useState} from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Repeat,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  Plus,
  Trash2,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  Volume2,
  VolumeX,
  Shapes,
  ListOrdered,
  BookOpen,
} from 'lucide-react';
import {
  BRANCHING_PRACTICE_CHALLENGES,
  BRANCHING_SCENARIOS,
  DIRECTION_LABELS,
  LINEAR_PRACTICE_CHALLENGES,
  LOOP_PRACTICE_CHALLENGES,
  LOOP_SCENARIOS,
  type AssembledFlowBlock,
  type BranchingForm,
  type BranchingScenario,
  type Direction,
  type FlowBlockKind,
  type LessonTopic,
  type LoopFrame,
  type LoopScenario,
  type RobotPosition,
} from '../types/algorithm';
import {FlowConnector, FlowgorithmBlock, type FlowgorithmKind} from './FlowgorithmBlock';
import {VerbalAlgorithmCard, type VerbalLine} from './VerbalAlgorithmCard';

export type PracticeResultStatus = 'idle' | 'running' | 'passed' | 'failed';
type AssemblyView = 'blocks' | 'verbal';

interface PracticeDeckProps {
  lesson: LessonTopic;
  activeChallengeIdx: number;
  solvedIds: Record<string, boolean>;
  totalPracticeSolvedCount: number;
  totalPracticeChallengesCount: number;
  resultStatus: PracticeResultStatus;
  resultMessage: string | null;
  replayCount: number;
  isPlaying: boolean;
  speed: number;
  soundEnabled: boolean;
  assembledBlocks: AssembledFlowBlock[];
  // Linear props
  linearStart: RobotPosition;
  linearGoal: {col: number; row: number};
  linearPhase: number;
  linearHasProgress: boolean;
  // Branching props
  branchPhase: number;
  score: number;
  boolCondition: boolean;
  branchingForm: BranchingForm;
  branchScenario: BranchingScenario;
  // Loop props
  loopFrame: LoopFrame;
  loopFrameIdx: number;
  loopTotalFrames: number;
  loopTargetCount: number;
  loopScenario: LoopScenario;
  // Handlers
  onSelectChallenge: (idx: number) => void;
  onRunAndCheck: () => void;
  onReplayExecution: () => void;
  onTogglePlay: () => void;
  onStepPrev: () => void;
  onStepNext: () => void;
  onResetExecution: () => void;
  onNextChallenge: () => void;
  onChangeSpeed: (speed: number) => void;
  onToggleSound: () => void;
  onAddAssembledBlock: (template: Omit<AssembledFlowBlock, 'uid'>) => void;
  onRemoveAssembledBlock: (uid: string) => void;
  onMoveAssembledBlock: (uid: string, dir: -1 | 1) => void;
  onClearAssembledBlocks: () => void;
  onChangeLinearStart: (pos: RobotPosition) => void;
  onChangeScore: (score: number) => void;
  onChangeBoolCondition: (val: boolean) => void;
  onChangeBranchingForm: (form: BranchingForm) => void;
  onSelectBranchScenario: (id: BranchingScenario['id']) => void;
  onSelectLoopScenario: (id: LoopScenario['id']) => void;
  onChangeLoopTargetCount: (count: number) => void;
  onOpenDetailedLesson?: () => void;
}

const SPEED_OPTIONS = [0.5, 1, 1.5, 2];
const GRID_ROWS = 4;

const KIND_TO_FLOWGORITHM: Record<FlowBlockKind, FlowgorithmKind> = {
  input: 'input',
  action: 'process',
  condition: 'condition',
  'branch-true': 'process',
  'branch-false': 'process',
  'loop-back': 'loop-back',
  output: 'output',
};

const KIND_SHAPE_LABEL: Record<FlowBlockKind, string> = {
  input: 'Оруулах',
  action: 'Үйлдэл',
  condition: 'Нөхцөл',
  'branch-true': 'Тийм',
  'branch-false': 'Үгүй',
  'loop-back': 'Буцах',
  output: 'Хэвлэх',
};

export function PracticeDeck({
  lesson,
  activeChallengeIdx,
  solvedIds,
  totalPracticeSolvedCount,
  totalPracticeChallengesCount,
  resultStatus,
  resultMessage,
  replayCount,
  isPlaying,
  speed,
  soundEnabled,
  assembledBlocks,
  linearStart,
  linearGoal,
  linearPhase,
  linearHasProgress,
  branchPhase,
  score,
  boolCondition,
  branchingForm,
  branchScenario,
  loopFrame,
  loopFrameIdx,
  loopTotalFrames,
  loopTargetCount,
  loopScenario,
  onSelectChallenge,
  onRunAndCheck,
  onReplayExecution,
  onTogglePlay,
  onStepPrev,
  onStepNext,
  onResetExecution,
  onNextChallenge,
  onChangeSpeed,
  onToggleSound,
  onAddAssembledBlock,
  onRemoveAssembledBlock,
  onMoveAssembledBlock,
  onClearAssembledBlocks,
  onChangeLinearStart,
  onChangeScore,
  onChangeBoolCondition,
  onChangeBranchingForm,
  onSelectBranchScenario,
  onSelectLoopScenario,
  onChangeLoopTargetCount,
  onOpenDetailedLesson,
}: PracticeDeckProps) {
  const [showHint, setShowHint] = useState(false);
  const [assemblyView, setAssemblyView] = useState<AssemblyView>('blocks');

  const challenges =
    lesson === 'linear'
      ? LINEAR_PRACTICE_CHALLENGES
      : lesson === 'branching'
        ? BRANCHING_PRACTICE_CHALLENGES
        : LOOP_PRACTICE_CHALLENGES;

  const safeIdx = Math.min(activeChallengeIdx, challenges.length - 1);
  const currentChallenge = challenges[safeIdx];
  const solvedInLesson = challenges.filter((c) => Boolean(solvedIds[c.id])).length;
  const isSolved = Boolean(solvedIds[currentChallenge.id]);
  const hasNext = safeIdx < challenges.length - 1;

  const startX = linearStart.col + 1;
  const startY = GRID_ROWS - linearStart.row;
  const goalX = linearGoal.col + 1;
  const goalY = GRID_ROWS - linearGoal.row;
  const startDirLabel = DIRECTION_LABELS[linearStart.dir];

  const isTrueBranch = branchScenario.usesNumericScore
    ? score >= 60
    : boolCondition;

  const branchInputDisplay = branchScenario.usesNumericScore
    ? `${score} оноо`
    : boolCondition
      ? branchScenario.trueLabel
      : branchScenario.falseLabel;

  const overallPercent = Math.round(
    (totalPracticeSolvedCount / Math.max(1, totalPracticeChallengesCount)) * 100,
  );

  const handlePickChallenge = (idx: number) => {
    setShowHint(false);
    onSelectChallenge(idx);
  };

  // Determine whether execution or manual stepping has begun
  const isExecutionActive =
    isPlaying ||
    resultStatus !== 'idle' ||
    (lesson === 'linear'
      ? linearHasProgress
      : lesson === 'branching'
        ? branchPhase > 0
        : loopFrameIdx > 0);

  // Determine whether an assembled block at idx is currently active during playback
  const linearActionBlocks = assembledBlocks.filter(
    (b) => b.kind === 'action' && b.commandType,
  );

  const isBlockActiveDuringPlay = (block: AssembledFlowBlock): boolean => {
    if (!isExecutionActive) return false;

    if (lesson === 'linear') {
      if (block.kind === 'input') return linearPhase === 0;
      if (block.kind === 'output') {
        return linearPhase === linearActionBlocks.length + 1 && linearActionBlocks.length > 0;
      }
      if (block.kind === 'action' && block.commandType) {
        const actionOrder = linearActionBlocks.findIndex((b) => b.uid === block.uid);
        return actionOrder !== -1 && linearPhase === actionOrder + 1;
      }
      return false;
    }

    if (lesson === 'branching') {
      if (block.kind === 'input') return branchPhase === 1;
      if (block.kind === 'condition') return branchPhase === 2;
      if (block.kind === 'branch-true') return branchPhase === 3 && isTrueBranch;
      if (block.kind === 'branch-false') return branchPhase === 3 && !isTrueBranch;
      if (block.kind === 'output') return branchPhase === 4;
      return false;
    }

    // Loop lesson
    if (block.kind === 'input') return loopFrame.nodeId === 'input';
    if (block.kind === 'condition') return loopFrame.nodeId === 'condition';
    if (block.kind === 'action') {
      return loopFrame.nodeId === 'action-1' || loopFrame.nodeId === 'action-2';
    }
    if (block.kind === 'loop-back') return loopFrame.nodeId === 'loop-back';
    if (block.kind === 'output') return loopFrame.nodeId === 'end';
    return false;
  };

  const activeBlockDuringPlay = assembledBlocks.find((b) =>
    isBlockActiveDuringPlay(b),
  );

  const executionStatusSummary = (() => {
    if (!isExecutionActive) return null;
    if (activeBlockDuringPlay) {
      return `Гүйцэтгэж буй алхам: ${activeBlockDuringPlay.blockTitle}`;
    }
    if (lesson === 'linear') {
      return `Шугаман гүйцэтгэл · Алхам ${Math.min(linearPhase, linearActionBlocks.length + 1)}/${linearActionBlocks.length + 1}`;
    }
    if (lesson === 'branching') {
      const labels = ['Эхлэл', 'Оруулах утга', 'Нөхцөл шалгах', 'Салаа сонголт', 'Дуусах'];
      return `Салаалсан гүйцэтгэл · ${labels[branchPhase] ?? 'Эхлэл'}`;
    }
    return loopFrame.activePass > 0
      ? `Давталт ${loopFrame.activePass}/${loopTargetCount} · ${loopFrame.comparisonFormula}`
      : `Давталтын гүйцэтгэл · ${loopFrame.comparisonFormula}`;
  })();

  // Palette definitions per lesson (aligned with Flowgorithm colors & symbols)
  const paletteItems: Array<{
    key: string;
    label: string;
    tone: string;
    template: Omit<AssembledFlowBlock, 'uid'>;
  }> = (() => {
    if (lesson === 'linear') {
      return [
        {
          key: 'lin-in',
          label: `▱ Оруулах (${startX}, ${startY})`,
          tone: 'border-sky-400 bg-sky-50 text-sky-950 hover:bg-sky-100',
          template: {
            kind: 'input',
            blockTitle: `Оруулах: (${startX}, ${startY}), ${startDirLabel}`,
            verbalText: `Гарааны цэг (${startX}, ${startY}) ба чиглэл (${startDirLabel}) утгыг оруулах`,
          },
        },
        {
          key: 'lin-f1',
          label: '▭ Урагш 1',
          tone: 'border-amber-400 bg-amber-50 text-amber-950 hover:bg-amber-100',
          template: {
            kind: 'action',
            commandType: 'FORWARD_1',
            blockTitle: 'Урагш 1 алхам',
            verbalText: 'Урагш 1 алхам явах',
          },
        },
        {
          key: 'lin-f3',
          label: '▭ Урагш 3',
          tone: 'border-amber-400 bg-amber-50 text-amber-950 hover:bg-amber-100',
          template: {
            kind: 'action',
            commandType: 'FORWARD_3',
            blockTitle: 'Урагш 3 алхам',
            verbalText: 'Урагш 3 алхам явах',
          },
        },
        {
          key: 'lin-tr',
          label: '▭ Баруун 90°',
          tone: 'border-amber-400 bg-amber-50 text-amber-950 hover:bg-amber-100',
          template: {
            kind: 'action',
            commandType: 'TURN_RIGHT',
            blockTitle: 'Баруун тийш 90°',
            verbalText: 'Баруун тийш 90° эргэх',
          },
        },
        {
          key: 'lin-tl',
          label: '▭ Зүүн 90°',
          tone: 'border-amber-400 bg-amber-50 text-amber-950 hover:bg-amber-100',
          template: {
            kind: 'action',
            commandType: 'TURN_LEFT',
            blockTitle: 'Зүүн тийш 90°',
            verbalText: 'Зүүн тийш 90° эргэх',
          },
        },
        {
          key: 'lin-out',
          label: `▱ Хэвлэх (${goalX}, ${goalY})`,
          tone: 'border-emerald-400 bg-emerald-50 text-emerald-950 hover:bg-emerald-100',
          template: {
            kind: 'output',
            blockTitle: `Үр дүн: Туг (${goalX}, ${goalY})`,
            verbalText: `Туг (${goalX}, ${goalY}) байрлалд хүрсэн үр дүн гаргах`,
          },
        },
      ];
    }

    if (lesson === 'branching') {
      const items: Array<{
        key: string;
        label: string;
        tone: string;
        template: Omit<AssembledFlowBlock, 'uid'>;
      }> = [
        {
          key: 'br-in',
          label: `▱ Оруулах (${branchScenario.inputLabel})`,
          tone: 'border-sky-400 bg-sky-50 text-sky-950 hover:bg-sky-100',
          template: {
            kind: 'input',
            blockTitle: `Оруулах: ${branchScenario.inputLabel}`,
            verbalText: `Оруулах: ${branchScenario.inputLabel}-ийн утгыг гараас авах`,
          },
        },
        {
          key: 'br-cond',
          label: '◇ Нөхцөл шалгах',
          tone: 'border-orange-400 bg-orange-50 text-orange-950 hover:bg-orange-100',
          template: {
            kind: 'condition',
            blockTitle: branchScenario.conditionLabel,
            verbalText: `Хэрэв «${branchScenario.conditionLabel}» эсэхийг шалгах`,
          },
        },
        {
          key: 'br-t',
          label: `▭ Тийм: ${branchScenario.trueOutcome}`,
          tone: 'border-amber-400 bg-amber-50 text-amber-950 hover:bg-amber-100',
          template: {
            kind: 'branch-true',
            blockTitle: `Тийм → ${branchScenario.trueOutcome}`,
            verbalText: `Тийм үед: «${branchScenario.trueOutcome}» үйлдэл хийх`,
          },
        },
      ];

      if (branchingForm === 'complete') {
        items.push({
          key: 'br-f',
          label: `▭ Үгүй: ${branchScenario.falseOutcome}`,
          tone: 'border-amber-400 bg-amber-50 text-amber-950 hover:bg-amber-100',
          template: {
            kind: 'branch-false',
            blockTitle: `Үгүй → ${branchScenario.falseOutcome}`,
            verbalText: `Үгүй бол: «${branchScenario.falseOutcome}» үйлдэл хийх`,
          },
        });
      }

      items.push({
        key: 'br-out',
        label: '▱ Хэвлэх (Үр дүн)',
        tone: 'border-emerald-400 bg-emerald-50 text-emerald-950 hover:bg-emerald-100',
        template: {
          kind: 'output',
          blockTitle: 'Үр дүн гаргах',
          verbalText: 'Сонгогдсон салааны үр дүнг харуулах',
        },
      });

      return items;
    }

    return [
      {
        key: 'lp-in',
        label: `▱ Оруулах (N = ${loopTargetCount})`,
        tone: 'border-sky-400 bg-sky-50 text-sky-950 hover:bg-sky-100',
        template: {
          kind: 'input',
          blockTitle: `Оруулах: N = ${loopTargetCount} ${loopScenario.unitLabel}`,
          verbalText: `Зорилтот тоо N = ${loopTargetCount} ${loopScenario.unitLabel} оруулах`,
        },
      },
      {
        key: 'lp-cond',
        label: '◇ Жиших нөхцөл',
        tone: 'border-orange-400 bg-orange-50 text-orange-950 hover:bg-orange-100',
        template: {
          kind: 'condition',
          blockTitle: loopScenario.conditionTemplate(loopTargetCount),
          verbalText: `Хэрэв «${loopScenario.conditionTemplate(loopTargetCount)}» бол давтах`,
        },
      },
      {
        key: 'lp-act',
        label: `▭ ${loopScenario.action1Label}`,
        tone: 'border-amber-400 bg-amber-50 text-amber-950 hover:bg-amber-100',
        template: {
          kind: 'action',
          blockTitle: `${loopScenario.action1Label} ба ${loopScenario.action2Label}`,
          verbalText: `«${loopScenario.action1Label}» болон «${loopScenario.action2Label}» хийх`,
        },
      },
      {
        key: 'lp-back',
        label: '↺ Буцаж жиших',
        tone: 'border-slate-400 bg-slate-50 text-slate-900 hover:bg-slate-100',
        template: {
          kind: 'loop-back',
          blockTitle: 'Нөхцөл рүү буцаж жиших',
          verbalText: 'Жиших нөхцөл рүү буцаж дахин шалгах',
        },
      },
      {
        key: 'lp-out',
        label: '▱ Хэвлэх (Үр дүн)',
        tone: 'border-emerald-400 bg-emerald-50 text-emerald-950 hover:bg-emerald-100',
        template: {
          kind: 'output',
          blockTitle: `Үр дүн: ${loopScenario.endOutcome}`,
          verbalText: `Нөхцөл «Үгүй» болоход: ${loopScenario.endOutcome}`,
        },
      },
    ];
  })();

  // Synchronized Verbal Algorithm lines built directly from student's assembledBlocks
  const verbalLines: VerbalLine[] = [
    {
      id: 'v-start',
      stepNumber: '1.',
      text: 'Эхлэх',
      isActive:
        isExecutionActive &&
        (lesson === 'linear'
          ? linearPhase === 0 && assembledBlocks.length === 0
          : lesson === 'branching'
            ? branchPhase === 0
            : loopFrame.nodeId === 'start'),
      tone: 'emerald',
    },
    ...assembledBlocks.map((b, idx): VerbalLine => {
      const tone: VerbalLine['tone'] =
        b.kind === 'condition'
          ? 'violet'
          : b.kind === 'branch-true' || b.kind === 'output'
            ? 'emerald'
            : b.kind === 'branch-false'
              ? 'rose'
              : b.kind === 'action' && lesson === 'loop'
                ? 'amber'
                : 'sky';

      return {
        id: `v-${b.uid}`,
        stepNumber: `${idx + 2}.`,
        text: b.verbalText,
        indent:
          b.kind === 'branch-true' ||
          b.kind === 'branch-false' ||
          (lesson === 'loop' && (b.kind === 'action' || b.kind === 'loop-back')),
        isActive: isBlockActiveDuringPlay(b),
        tone,
      };
    }),
    {
      id: 'v-end',
      stepNumber: `${assembledBlocks.length + 2}.`,
      text:
        lesson === 'linear'
          ? `Төгсгөл (Туг (${goalX}, ${goalY}) хүрэх)`
          : lesson === 'branching'
            ? 'Дуусах'
            : `Дуусах (${loopScenario.endOutcome})`,
      isActive:
        isExecutionActive &&
        (lesson === 'linear'
          ? linearPhase === linearActionBlocks.length + 1 && linearActionBlocks.length > 0
          : lesson === 'branching'
            ? branchPhase === 4
            : loopFrame.nodeId === 'end'),
      tone: 'emerald',
    },
  ];

  const getVerbalRowClasses = (kind: FlowBlockKind, active: boolean) => {
    if (active) {
      return 'bg-sky-600 border-sky-800 text-white shadow-xs';
    }
    switch (kind) {
      case 'input':
        return 'bg-sky-50 border-sky-300 text-sky-950';
      case 'output':
        return 'bg-emerald-50 border-emerald-300 text-emerald-950';
      case 'condition':
        return 'bg-orange-50 border-orange-300 text-orange-950';
      case 'branch-true':
        return 'bg-emerald-50 border-emerald-300 text-emerald-950';
      case 'branch-false':
        return 'bg-rose-50 border-rose-300 text-rose-950';
      case 'loop-back':
        return 'bg-slate-100 border-slate-300 text-slate-900';
      default:
        return 'bg-amber-50 border-amber-300 text-amber-950';
    }
  };

  return (
    <aside className="flex flex-col gap-5">
      {/* Challenge Selector & Progress Card */}
      <section className="rounded-xl bg-white border border-slate-200 p-5 shadow-xs flex flex-col gap-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-slate-900">
            Дадлага бодлого
          </h2>
          <span className="text-xs font-mono font-semibold text-slate-600 tabular-nums">
            {solvedInLesson} / {challenges.length} бодсон
            {replayCount > 0 ? ` · ${replayCount}x` : ''}
          </span>
        </div>

        {/* Compact Student Practice Progress Strip */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span>Миний дадлагын нийт ахиц</span>
            <span className="font-mono font-semibold text-sky-700 tabular-nums">
              {totalPracticeSolvedCount} / {totalPracticeChallengesCount} ({overallPercent}%)
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-sky-600 transition-all duration-300"
              style={{width: `${overallPercent}%`}}
            />
          </div>
        </div>

        {/* 5 Challenge Tabs */}
        <div className="grid grid-cols-5 gap-1 p-1 bg-slate-100 rounded-lg">
          {challenges.map((ch, idx) => {
            const active = idx === safeIdx;
            const done = Boolean(solvedIds[ch.id]);
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => handlePickChallenge(idx)}
                className={`py-1.5 px-1 rounded-md text-xs font-semibold transition-colors flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {done && (
                  <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                )}
                <span className="tabular-nums">#{idx + 1}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-1.5">
          <h3 className="text-sm font-semibold text-slate-900">
            {currentChallenge.title}
          </h3>
          <p className="text-sm text-slate-700 leading-relaxed">
            {currentChallenge.prompt}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <button
            type="button"
            onClick={() => setShowHint((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 hover:text-sky-900 cursor-pointer"
          >
            <Lightbulb className="w-3.5 h-3.5" />
            {showHint ? 'Санааг нуух' : 'Санаа харах'}
          </button>

          {isSolved && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Бодсон
            </span>
          )}
        </div>

        {showHint && (
          <div className="rounded-lg bg-sky-50 border border-sky-200 px-3 py-2 text-xs text-sky-900 leading-relaxed">
            {currentChallenge.hint}
          </div>
        )}
      </section>

      {/* Interactive Solution Builder Card */}
      <section className="rounded-xl bg-white border border-slate-200 p-5 shadow-xs flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900">
            Өөрөө угсарч гүйцэтгэх
          </h2>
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

        {/* Mode Switcher: Блок схем угсрах ⇄ Үгэн алгоритм угсрах */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => setAssemblyView('blocks')}
            className={`inline-flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              assemblyView === 'blocks'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Shapes className="w-3.5 h-3.5 text-sky-600 shrink-0" />
            Блок схем угсрах
          </button>
          <button
            type="button"
            onClick={() => setAssemblyView('verbal')}
            className={`inline-flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              assemblyView === 'verbal'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ListOrdered className="w-3.5 h-3.5 text-sky-600 shrink-0" />
            Үгэн алгоритм угсрах
          </button>
        </div>

        {/* STEP 1: Input Value Settings for ALL 3 Algorithms */}
        <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 flex flex-col gap-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-800">
              1. Оруулах утга тохируулах
            </span>
            <span className="font-mono text-sky-700 font-semibold tabular-nums">
              {lesson === 'linear' && `(${startX}, ${startY}) · ${startDirLabel}`}
              {lesson === 'branching' && branchInputDisplay}
              {lesson === 'loop' && `N = ${loopTargetCount} ${loopScenario.unitLabel}`}
            </span>
          </div>

          {lesson === 'linear' && (
            <div className="grid grid-cols-3 gap-2">
              <label className="flex flex-col gap-1 text-[11px] text-slate-600">
                Гараа X (1–6)
                <input
                  type="number"
                  min={1}
                  max={6}
                  value={startX}
                  onChange={(e) => {
                    const x = Math.max(1, Math.min(6, Number(e.target.value) || 1));
                    onChangeLinearStart({...linearStart, col: x - 1});
                  }}
                  className="h-8 px-2 rounded-md border border-slate-200 bg-white font-mono text-xs font-bold text-slate-900 tabular-nums"
                />
              </label>
              <label className="flex flex-col gap-1 text-[11px] text-slate-600">
                Гараа Y (1–4)
                <input
                  type="number"
                  min={1}
                  max={4}
                  value={startY}
                  onChange={(e) => {
                    const y = Math.max(1, Math.min(4, Number(e.target.value) || 1));
                    onChangeLinearStart({...linearStart, row: GRID_ROWS - y});
                  }}
                  className="h-8 px-2 rounded-md border border-slate-200 bg-white font-mono text-xs font-bold text-slate-900 tabular-nums"
                />
              </label>
              <label className="flex flex-col gap-1 text-[11px] text-slate-600">
                Чиглэл
                <select
                  value={linearStart.dir}
                  onChange={(e) =>
                    onChangeLinearStart({
                      ...linearStart,
                      dir: e.target.value as Direction,
                    })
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
          )}

          {lesson === 'branching' && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg">
                <button
                  type="button"
                  onClick={() => onChangeBranchingForm('complete')}
                  className={`flex-1 py-1 px-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    branchingForm === 'complete'
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Гүйцэт салаалалт
                </button>
                <button
                  type="button"
                  onClick={() => onChangeBranchingForm('incomplete')}
                  className={`flex-1 py-1 px-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    branchingForm === 'incomplete'
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Гүйцэт бус
                </button>
              </div>

              <div className="grid grid-cols-3 gap-1">
                {BRANCHING_SCENARIOS.map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => onSelectBranchScenario(sc.id)}
                    className={`py-1.5 px-1.5 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer truncate ${
                      branchScenario.id === sc.id
                        ? 'bg-sky-600 border-sky-700 text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {sc.title}
                  </button>
                ))}
              </div>

              {branchScenario.usesNumericScore ? (
                <div className="flex items-center gap-2 pt-0.5">
                  <input
                    id="practice-score-slider"
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={score}
                    onChange={(e) => onChangeScore(Number(e.target.value))}
                    aria-label="Оруулах онооны гулсуур"
                    className="flex-1 accent-sky-600 cursor-pointer"
                  />
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={score}
                    onChange={(e) => {
                      const val = Math.max(0, Math.min(100, Number(e.target.value) || 0));
                      onChangeScore(val);
                    }}
                    aria-label="Оруулах оноо"
                    className="w-16 h-8 px-2 rounded-md border border-slate-300 bg-white font-mono text-xs font-bold text-slate-900 text-right tabular-nums"
                  />
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onChangeBoolCondition(true)}
                    className={`py-1.5 px-3 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      boolCondition
                        ? 'bg-emerald-600 border-emerald-700 text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    Тийм (Үнэн)
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeBoolCondition(false)}
                    className={`py-1.5 px-3 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      !boolCondition
                        ? 'bg-rose-600 border-rose-700 text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    Үгүй (Худал)
                  </button>
                </div>
              )}
            </div>
          )}

          {lesson === 'loop' && (
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap gap-1.5">
                {LOOP_SCENARIOS.map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => onSelectLoopScenario(sc.id)}
                    className={`px-2 py-1 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                      loopScenario.id === sc.id
                        ? 'bg-sky-600 border-sky-700 text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {sc.title}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <input
                  id="practice-loop-slider"
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={loopTargetCount}
                  onChange={(e) => onChangeLoopTargetCount(Number(e.target.value))}
                  aria-label="Давталтын тооны гулсуур"
                  className="flex-1 accent-sky-600 cursor-pointer"
                />
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={loopTargetCount}
                  onChange={(e) => {
                    const val = Math.max(1, Math.min(5, Number(e.target.value) || 1));
                    onChangeLoopTargetCount(val);
                  }}
                  aria-label="Оруулах N утга"
                  className="w-14 h-8 px-2 rounded-md border border-slate-300 bg-white font-mono text-xs font-bold text-slate-900 text-right tabular-nums"
                />
              </div>
            </div>
          )}
        </div>

        {/* STEP 2: Interactive Assembled Sequence */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between text-xs text-slate-600">
            <span className="font-semibold text-slate-800">
              2. {assemblyView === 'blocks' ? 'Угсарсан блок схем' : 'Угсарсан үгэн алхмууд'} ({assembledBlocks.length}/10)
            </span>
            {assembledBlocks.length > 0 && (
              <button
                type="button"
                onClick={onClearAssembledBlocks}
                className="text-xs font-medium text-slate-500 hover:text-rose-700 cursor-pointer"
              >
                Цэвэрлэх
              </button>
            )}
          </div>

          {assembledBlocks.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-4 text-center text-xs text-slate-500">
              Доорх сан (палетт)-аас блок эсвэл үгэн алхмуудыг дарааллаар нэмж угсарна уу.
            </div>
          ) : assemblyView === 'blocks' ? (
            /* Dead-center aligned Flowgorithm spine with fixed right control rail */
            <div className="flex flex-col items-stretch gap-0.5">
              <div className="flex items-center gap-1.5">
                <div className="flex-1 min-w-0">
                  <FlowgorithmBlock kind="terminator" label="Эхлэл" compact />
                </div>
                <div className="w-[104px] shrink-0" aria-hidden="true" />
              </div>

              <div className="flex items-center gap-1.5">
                <div className="flex-1 min-w-0">
                  <FlowConnector height={14} />
                </div>
                <div className="w-[104px] shrink-0" aria-hidden="true" />
              </div>

              {assembledBlocks.map((block, idx) => {
                const isActive = isBlockActiveDuringPlay(block);
                const fgKind = KIND_TO_FLOWGORITHM[block.kind];

                return (
                  <div key={block.uid} className="w-full flex flex-col gap-0.5">
                    <div className="w-full flex items-center gap-1.5">
                      <div className="flex-1 min-w-0">
                        <FlowgorithmBlock
                          kind={fgKind}
                          stepNumber={`${idx + 1}.`}
                          label={block.blockTitle}
                          active={isActive}
                          compact
                        />
                      </div>

                      <div className="w-[104px] flex items-center justify-end gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => onMoveAssembledBlock(block.uid, -1)}
                          aria-label="Дээш зөөх"
                          className="inline-flex items-center justify-center w-8 h-9 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === assembledBlocks.length - 1}
                          onClick={() => onMoveAssembledBlock(block.uid, 1)}
                          aria-label="Доош зөөх"
                          className="inline-flex items-center justify-center w-8 h-9 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveAssembledBlock(block.uid)}
                          aria-label="Блок устгах"
                          className="inline-flex items-center justify-center w-8 h-9 rounded-lg border border-slate-200 bg-white text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <div className="flex-1 min-w-0">
                        <FlowConnector active={isActive} tone="sky" height={14} />
                      </div>
                      <div className="w-[104px] shrink-0" aria-hidden="true" />
                    </div>
                  </div>
                );
              })}

              <div className="flex items-center gap-1.5">
                <div className="flex-1 min-w-0">
                  <FlowgorithmBlock kind="terminator" label="Төгсгөл" compact />
                </div>
                <div className="w-[104px] shrink-0" aria-hidden="true" />
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-stretch gap-1.5">
              {assembledBlocks.map((block, idx) => {
                const isActive = isBlockActiveDuringPlay(block);

                return (
                  <div key={block.uid} className="w-full flex items-center gap-1.5">
                    <div
                      className={`flex-1 min-w-0 px-3 py-2 rounded-lg border-2 text-xs font-semibold transition-colors ${getVerbalRowClasses(
                        block.kind,
                        isActive,
                      )}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <span className="font-mono text-[10px] opacity-75 mr-1.5 tabular-nums">
                            {idx + 1}.
                          </span>
                          <span>{block.verbalText}</span>
                        </div>
                        <span className="text-[10px] font-mono opacity-80 shrink-0">
                          {KIND_SHAPE_LABEL[block.kind]}
                        </span>
                      </div>
                    </div>

                    <div className="w-[104px] flex items-center justify-end gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => onMoveAssembledBlock(block.uid, -1)}
                        aria-label="Дээш зөөх"
                        className="inline-flex items-center justify-center w-8 h-9 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === assembledBlocks.length - 1}
                        onClick={() => onMoveAssembledBlock(block.uid, 1)}
                        aria-label="Доош зөөх"
                        className="inline-flex items-center justify-center w-8 h-9 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveAssembledBlock(block.uid)}
                        aria-label="Алхам устгах"
                        className="inline-flex items-center justify-center w-8 h-9 rounded-lg border border-slate-200 bg-white text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Palette of available blocks / verbal actions */}
          <div className="pt-2 border-t border-slate-100 flex flex-col gap-1.5">
            <span className="text-[11px] font-semibold text-slate-600">
              {assemblyView === 'blocks' ? 'Блок нэмэх:' : 'Үгэн алхам нэмэх:'}
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {paletteItems.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  disabled={assembledBlocks.length >= 10}
                  onClick={() => onAddAssembledBlock(item.template)}
                  className={`inline-flex items-center justify-start gap-1.5 px-2.5 py-2 rounded-lg border text-xs font-semibold transition-colors disabled:opacity-40 cursor-pointer text-left ${item.tone}`}
                >
                  <Plus className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    {assemblyView === 'blocks'
                      ? item.label
                      : item.template.verbalText}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Execute / Step / Replay / Speed Row */}
        <div className="flex flex-col gap-2.5 pt-2 border-t border-slate-100">
          {executionStatusSummary && resultStatus === 'running' && (
            <div className="rounded-lg bg-sky-50 border border-sky-200 px-3 py-2 flex items-center justify-between gap-2 text-xs font-semibold text-sky-900">
              <span className="truncate">{executionStatusSummary}</span>
              <span className="font-mono text-[11px] text-sky-700 shrink-0 tabular-nums">
                {isPlaying ? 'Ажиллаж байна...' : 'Зогссон'}
              </span>
            </div>
          )}

          <div className="flex items-center gap-2">
            {isPlaying ? (
              <button
                type="button"
                onClick={onTogglePlay}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Pause className="w-4 h-4" />
                Түр зогсоох
              </button>
            ) : (
              <button
                type="button"
                disabled={assembledBlocks.length === 0}
                onClick={onRunAndCheck}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
              >
                <Play className="w-4 h-4" />
                Гүйцэтгэж шалгах
              </button>
            )}

            <button
              type="button"
              disabled={assembledBlocks.length === 0}
              onClick={onReplayExecution}
              title="Давтан гүйцэтгэх"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Repeat className="w-4 h-4 text-sky-600" />
              Давтан хийх
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={assembledBlocks.length === 0}
                onClick={onStepPrev}
                title="Өмнөх алхам"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium disabled:opacity-40 cursor-pointer whitespace-nowrap"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Алхам
              </button>
              <button
                type="button"
                disabled={
                  assembledBlocks.length === 0 ||
                  (lesson === 'loop' && loopFrameIdx >= loopTotalFrames - 1)
                }
                onClick={onStepNext}
                title="Дараагийн алхам"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium disabled:opacity-40 cursor-pointer whitespace-nowrap"
              >
                Алхам
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={!isExecutionActive}
                onClick={onResetExecution}
                title="Гүйцэтгэлийг эхлэл рүү буцаах"
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-medium disabled:opacity-40 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-xs font-medium text-slate-600 whitespace-nowrap">
                Хурд:
              </span>
              <div className="flex items-center gap-0.5 p-0.5 bg-slate-100 rounded-lg">
                {SPEED_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => onChangeSpeed(opt)}
                    className={`px-2 py-0.5 rounded-md text-xs font-mono tabular-nums transition-colors cursor-pointer ${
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
          </div>
        </div>

        {/* Verification Feedback Banner */}
        {resultStatus === 'passed' && resultMessage && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 flex flex-col gap-2.5">
            <div className="flex items-start gap-2 text-emerald-900">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <p className="text-xs font-medium leading-relaxed">
                {resultMessage}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onReplayExecution}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-emerald-300 text-emerald-800 text-xs font-semibold hover:bg-emerald-100 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Давтан гүйцэтгэх
              </button>
              {hasNext && (
                <button
                  type="button"
                  onClick={onNextChallenge}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  Дараагийн бодлого
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}

        {resultStatus === 'failed' && resultMessage && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 flex flex-col gap-2.5">
            <div className="flex items-start gap-2 text-rose-900">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="text-xs leading-relaxed">
                <p className="font-semibold text-rose-950">Хаана алдсан бэ?</p>
                <p className="font-medium mt-0.5">{resultMessage}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onReplayExecution}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-rose-300 text-rose-800 text-xs font-semibold hover:bg-rose-100 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Дахин оролдох
              </button>
              {onOpenDetailedLesson && (
                <button
                  type="button"
                  onClick={onOpenDetailedLesson}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Хичээл үзэх →
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Live Synchronized Verbal Algorithm Preview */}
      <VerbalAlgorithmCard
        subtitle="Угсарсан дараалал"
        lines={verbalLines}
      />
    </aside>
  );
}
