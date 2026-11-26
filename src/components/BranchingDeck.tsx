import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Repeat,
  Volume2,
  VolumeX,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import {
  BRANCHING_TIMELINE,
  type BranchingForm,
  type BranchingScenario,
  type StageMode,
} from '../types/algorithm';
import {FlowConnector, FlowgorithmBlock} from './FlowgorithmBlock';
import {VerbalAlgorithmCard} from './VerbalAlgorithmCard';

interface BranchingDeckProps {
  stageMode: StageMode;
  activePhase: number; // 0..4
  isPlaying: boolean;
  speed: number;
  loop: boolean;
  soundEnabled: boolean;
  score: number;
  boolCondition: boolean;
  scenario: BranchingScenario;
  branchingForm: BranchingForm;
  onTogglePlay: () => void;
  onStepPrev: () => void;
  onStepNext: () => void;
  onReset: () => void;
  onSelectPhase: (phase: number) => void;
  onChangeSpeed: (speed: number) => void;
  onToggleLoop: () => void;
  onToggleSound: () => void;
  onChangeScore: (score: number) => void;
  onChangeBoolCondition: (val: boolean) => void;
  onChangeBranchingForm: (form: BranchingForm) => void;
}

const SPEED_OPTIONS = [0.5, 1, 1.5, 2];

export function BranchingDeck({
  stageMode,
  activePhase,
  isPlaying,
  speed,
  loop,
  soundEnabled,
  score,
  boolCondition,
  scenario,
  branchingForm,
  onTogglePlay,
  onStepPrev,
  onStepNext,
  onReset,
  onSelectPhase,
  onChangeSpeed,
  onToggleLoop,
  onToggleSound,
  onChangeScore,
  onChangeBoolCondition,
  onChangeBranchingForm,
}: BranchingDeckProps) {
  const isTrueBranch = scenario.usesNumericScore ? score >= 60 : boolCondition;
  const isComplete = stageMode === 'simulator' ? branchingForm === 'complete' : true;
  const phaseInfo =
    BRANCHING_TIMELINE[Math.min(activePhase, BRANCHING_TIMELINE.length - 1)];

  const inputValueDisplay = scenario.usesNumericScore
    ? `${score} оноо`
    : boolCondition
      ? scenario.trueLabel
      : scenario.falseLabel;

  const dynamicTitle =
    activePhase === 1
      ? `Оруулах утга: ${scenario.inputLabel} = ${inputValueDisplay}`
      : activePhase === 2
        ? `Нөхцөл: ${scenario.conditionLabel}`
        : activePhase === 3
          ? isTrueBranch
            ? `Тийм салаа → ${scenario.trueOutcome}`
            : isComplete
              ? `Үгүй салаа → ${scenario.falseOutcome}`
              : 'Үгүй салаа → Үйлдэлгүй шууд дуусах'
          : phaseInfo.title;

  const dynamicSubtitle =
    activePhase === 1
      ? scenario.usesNumericScore
        ? `Гараас шалгалтын оноо = ${score} утгыг оруулна. Дараагийн алхамд энэ утгыг 60 босготой шалгана.`
        : `Гараас «${scenario.inputLabel} = ${inputValueDisplay}» гэсэн өгөгдөл оруулж нөхцөл шалгахад бэлдэнэ.`
      : activePhase === 2
        ? scenario.usesNumericScore
          ? `Оруулсан оноо ${score} нь 60-аас их буюу тэнцүү эсэхийг шалгана. Үр дүн: ${
              isTrueBranch ? 'Тийм (Үнэн)' : 'Үгүй (Худал)'
            }.`
          : `Оруулсан төлөв «${inputValueDisplay}» байгаа тул харгалзах салааг сонгоно.`
        : activePhase === 3
          ? isTrueBranch
            ? `Нөхцөл биелсэн тул «${scenario.trueOutcome}» үйлдлийг гүйцэтгэнэ.`
            : isComplete
              ? `Гүйцэт салаалалт тул «Үгүй» үед «${scenario.falseOutcome}» үйлдлийг хийнэ.`
              : `Гүйцэт бус салаалалт тул «Үгүй» үед ямар ч үйлдэл хийлгүй шууд «Дуусах» руу алгасна.`
          : phaseInfo.subtitle;

  return (
    <aside className="flex flex-col gap-5">
      {/* Playback Controls Card */}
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
            disabled={activePhase <= 0}
            aria-label="Өмнөх алхам"
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onStepNext}
            disabled={activePhase >= BRANCHING_TIMELINE.length - 1}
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

      {/* Interactive Condition Input Control */}
      <section className="rounded-xl bg-white border border-slate-200 p-5 shadow-xs flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-slate-900">
            ▱ Оруулах утга ба нөхцөл
          </h2>
          <span className="inline-flex items-center gap-1 text-xs font-semibold">
            {isTrueBranch ? (
              <span className="inline-flex items-center gap-1 text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {scenario.trueLabel}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-rose-700">
                <XCircle className="w-3.5 h-3.5" />
                {scenario.falseLabel}
              </span>
            )}
          </span>
        </div>

        {/* Branching Form Switcher in Simulator */}
        {stageMode === 'simulator' && (
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => onChangeBranchingForm('complete')}
              className={`flex-1 py-1.5 px-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                branchingForm === 'complete'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Гүйцэт салаалалт
            </button>
            <button
              type="button"
              onClick={() => onChangeBranchingForm('incomplete')}
              className={`flex-1 py-1.5 px-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                branchingForm === 'incomplete'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Гүйцэт бус
            </button>
          </div>
        )}

        {scenario.usesNumericScore ? (
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
              <label htmlFor="branch-score-number" className="font-medium">
                {scenario.inputLabel}:
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="branch-score-number"
                  type="number"
                  min={0}
                  max={100}
                  value={score}
                  onChange={(e) => {
                    const val = Math.max(0, Math.min(100, Number(e.target.value) || 0));
                    onChangeScore(val);
                  }}
                  className="w-16 h-8 px-2 rounded-md border border-slate-300 bg-white font-mono text-xs font-bold text-slate-900 text-right tabular-nums"
                />
                <span className="font-mono text-slate-500">/ 100</span>
              </div>
            </div>
            <input
              id="score-slider"
              type="range"
              min={0}
              max={100}
              step={1}
              value={score}
              onChange={(e) => onChangeScore(Number(e.target.value))}
              aria-label="Нийт онооны гулсуур"
              className="w-full accent-sky-600 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400 tabular-nums">
              <span>0</span>
              <span className="text-slate-700 font-semibold">60 (Тэнцэх босго)</span>
              <span>100</span>
            </div>

            <div className="grid grid-cols-3 gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => onChangeScore(85)}
                className={`px-2 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  score > 60
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                85 оноо
              </button>
              <button
                type="button"
                onClick={() => onChangeScore(60)}
                className={`px-2 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  score === 60
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                60 (Тэнцүү)
              </button>
              <button
                type="button"
                onClick={() => onChangeScore(45)}
                className={`px-2 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  score < 60
                    ? 'bg-rose-50 border-rose-200 text-rose-800'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                45 оноо
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <p className="text-xs text-slate-600">
              {scenario.inputLabel} ({scenario.conditionLabel})
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChangeBoolCondition(true)}
                className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  boolCondition
                    ? 'bg-emerald-600 border-emerald-700 text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {scenario.trueLabel} (Үнэн)
              </button>
              <button
                type="button"
                onClick={() => onChangeBoolCondition(false)}
                className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  !boolCondition
                    ? 'bg-rose-600 border-rose-700 text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {scenario.falseLabel} (Худал)
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Active Step Annotation */}
      <section className="rounded-xl bg-white border border-slate-200 p-5 shadow-xs flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-xs text-slate-500 font-mono tabular-nums">
          <span>Алхмын тайлбар</span>
          <span>
            {activePhase + 1} / {BRANCHING_TIMELINE.length}
          </span>
        </div>
        <h3 className="text-base font-semibold text-slate-900">{dynamicTitle}</h3>
        <p className="text-sm text-slate-600 leading-relaxed">{dynamicSubtitle}</p>
      </section>

      {/* Compact Synchronized Flowgorithm Branching Sequence */}
      <section className="rounded-xl bg-white border border-slate-200 p-5 shadow-xs flex flex-col items-stretch gap-0.5">
        <h2 className="text-sm font-semibold text-slate-900 mb-2">
          Бүдүүвч дараалал (Flowgorithm)
        </h2>

        <FlowgorithmBlock
          kind="terminator"
          label="Эхлэл"
          active={activePhase === 0}
          onClick={() => onSelectPhase(0)}
          compact
        />

        <FlowConnector active={activePhase >= 1} tone="sky" height={16} />

        <FlowgorithmBlock
          kind="input"
          label={`Оруулах: ${scenario.inputLabel} = ${inputValueDisplay}`}
          active={activePhase === 1}
          onClick={() => onSelectPhase(1)}
          compact
        />

        <FlowConnector active={activePhase >= 2} tone="sky" height={16} />

        <FlowgorithmBlock
          kind="condition"
          label={scenario.conditionLabel}
          active={activePhase === 2}
          onClick={() => onSelectPhase(2)}
        />

        {/* Orthogonal SVG Splitter: Diamond -> Тийм (Left) & Үгүй (Right) */}
        <svg
          viewBox="0 0 320 34"
          className="w-full h-[34px] overflow-visible"
          aria-hidden="true"
        >
          {/* Left arm */}
          <path
            d="M 160 0 L 160 12 L 78 12 L 78 29"
            fill="none"
            stroke={activePhase >= 3 && isTrueBranch ? '#059669' : '#94A3B8'}
            strokeWidth={activePhase >= 3 && isTrueBranch ? '2.5' : '2'}
          />
          <polygon
            points="73,27 83,27 78,34"
            fill={activePhase >= 3 && isTrueBranch ? '#059669' : '#94A3B8'}
          />
          <text
            x="114"
            y="9"
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="700"
            fill={activePhase >= 3 && isTrueBranch ? '#059669' : '#475569'}
          >
            {scenario.trueLabel}
          </text>

          {/* Right arm */}
          <path
            d="M 160 0 L 160 12 L 242 12 L 242 29"
            fill="none"
            stroke={activePhase >= 3 && !isTrueBranch ? '#E11D48' : '#94A3B8'}
            strokeWidth={activePhase >= 3 && !isTrueBranch ? '2.5' : '2'}
          />
          <polygon
            points="237,27 247,27 242,34"
            fill={activePhase >= 3 && !isTrueBranch ? '#E11D48' : '#94A3B8'}
          />
          <text
            x="206"
            y="9"
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="700"
            fill={activePhase >= 3 && !isTrueBranch ? '#E11D48' : '#475569'}
          >
            {scenario.falseLabel}
          </text>
        </svg>

        <div className="w-full grid grid-cols-2 gap-2.5 items-stretch">
          <FlowgorithmBlock
            kind="process"
            label={scenario.trueOutcome}
            active={activePhase === 3 && isTrueBranch}
            dimmed={activePhase >= 3 && !isTrueBranch}
            compact
            onClick={() => {
              if (scenario.usesNumericScore && score < 60) onChangeScore(85);
              if (!scenario.usesNumericScore) onChangeBoolCondition(true);
              onSelectPhase(3);
            }}
          />

          {isComplete ? (
            <FlowgorithmBlock
              kind="process"
              label={scenario.falseOutcome}
              active={activePhase === 3 && !isTrueBranch}
              dimmed={activePhase >= 3 && isTrueBranch}
              compact
              onClick={() => {
                if (scenario.usesNumericScore && score >= 60) onChangeScore(45);
                if (!scenario.usesNumericScore) onChangeBoolCondition(false);
                onSelectPhase(3);
              }}
            />
          ) : (
            <FlowgorithmBlock
              kind="process"
              label="Үйлдэл хийхгүй"
              dashed
              active={activePhase === 3 && !isTrueBranch}
              dimmed={activePhase >= 3 && isTrueBranch}
              compact
              onClick={() => {
                if (scenario.usesNumericScore && score >= 60) onChangeScore(45);
                if (!scenario.usesNumericScore) onChangeBoolCondition(false);
                onSelectPhase(3);
              }}
            />
          )}
        </div>

        {/* Orthogonal SVG Merger -> Junction Circle -> Дуусах */}
        <svg
          viewBox="0 0 320 34"
          className="w-full h-[34px] overflow-visible"
          aria-hidden="true"
        >
          <path
            d="M 78 0 L 78 14 L 155 14"
            fill="none"
            stroke={activePhase >= 4 && isTrueBranch ? '#059669' : '#94A3B8'}
            strokeWidth="2"
          />
          <path
            d="M 242 0 L 242 14 L 165 14"
            fill="none"
            stroke={activePhase >= 4 && !isTrueBranch ? '#E11D48' : '#94A3B8'}
            strokeWidth="2"
          />
          <circle
            cx="160"
            cy="14"
            r="4.5"
            fill={activePhase >= 4 ? '#7C3AED' : '#FFFFFF'}
            stroke={activePhase >= 4 ? '#7C3AED' : '#94A3B8'}
            strokeWidth="2"
          />
          <line
            x1="160"
            y1="18.5"
            x2="160"
            y2="28"
            stroke={activePhase >= 4 ? '#7C3AED' : '#94A3B8'}
            strokeWidth="2"
          />
          <polygon
            points="155,27 165,27 160,34"
            fill={activePhase >= 4 ? '#7C3AED' : '#94A3B8'}
          />
        </svg>

        <FlowgorithmBlock
          kind="terminator"
          label="Дуусах"
          active={activePhase === 4}
          onClick={() => onSelectPhase(4)}
          compact
        />
      </section>

      {/* Synchronized Verbal Algorithm (Үгэн алгоритм) */}
      <VerbalAlgorithmCard
        subtitle={isComplete ? 'Гүйцэт салаалалт' : 'Гүйцэт бус салаалалт'}
        lines={
          isComplete
            ? [
                {
                  id: 'b-start',
                  stepNumber: '1.',
                  text: 'Эхлэх',
                  isActive: activePhase === 0,
                  tone: 'sky',
                  onClick: () => onSelectPhase(0),
                },
                {
                  id: 'b-input',
                  stepNumber: '2.',
                  text: `Оруулах: ${scenario.inputLabel} = ${inputValueDisplay}`,
                  isActive: activePhase === 1,
                  tone: 'sky',
                  onClick: () => onSelectPhase(1),
                },
                {
                  id: 'b-cond',
                  stepNumber: '3.',
                  text: `Хэрэв «${scenario.conditionLabel}» бол`,
                  isActive: activePhase === 2,
                  tone: 'sky',
                  onClick: () => onSelectPhase(2),
                },
                {
                  id: 'b-true',
                  stepNumber: '3.1',
                  text: `Тийм үед: «${scenario.trueOutcome}» үйлдлийг хийх`,
                  indent: true,
                  isActive: activePhase === 3 && isTrueBranch,
                  isDimmed: activePhase >= 3 && !isTrueBranch,
                  tone: 'emerald',
                  onClick: () => onSelectPhase(3),
                },
                {
                  id: 'b-false',
                  stepNumber: '3.2',
                  text: `Үгүй бол: «${scenario.falseOutcome}» үйлдлийг хийх`,
                  indent: true,
                  isActive: activePhase === 3 && !isTrueBranch,
                  isDimmed: activePhase >= 3 && isTrueBranch,
                  tone: 'rose',
                  onClick: () => onSelectPhase(3),
                },
                {
                  id: 'b-end',
                  stepNumber: '4.',
                  text: 'Дуусах',
                  isActive: activePhase === 4,
                  tone: 'sky',
                  onClick: () => onSelectPhase(4),
                },
              ]
            : [
                {
                  id: 'b-start',
                  stepNumber: '1.',
                  text: 'Эхлэх',
                  isActive: activePhase === 0,
                  tone: 'sky',
                  onClick: () => onSelectPhase(0),
                },
                {
                  id: 'b-input',
                  stepNumber: '2.',
                  text: `Оруулах: ${scenario.inputLabel} = ${inputValueDisplay}`,
                  isActive: activePhase === 1,
                  tone: 'sky',
                  onClick: () => onSelectPhase(1),
                },
                {
                  id: 'b-cond',
                  stepNumber: '3.',
                  text: `Хэрэв «${scenario.conditionLabel}» бол`,
                  isActive: activePhase === 2,
                  tone: 'sky',
                  onClick: () => onSelectPhase(2),
                },
                {
                  id: 'b-true',
                  stepNumber: '3.1',
                  text: `Тийм үед: «${scenario.trueOutcome}» үйлдлийг хийх`,
                  indent: true,
                  isActive: activePhase === 3 && isTrueBranch,
                  isDimmed: activePhase >= 3 && !isTrueBranch,
                  tone: 'emerald',
                  onClick: () => onSelectPhase(3),
                },
                {
                  id: 'b-skip',
                  stepNumber: '3.2',
                  text: 'Үгүй үед: нэмэлт үйлдэлгүйгээр шууд 4-р алхам руу шилжих',
                  indent: true,
                  isActive: activePhase === 3 && !isTrueBranch,
                  isDimmed: activePhase >= 3 && isTrueBranch,
                  tone: 'rose',
                  onClick: () => onSelectPhase(3),
                },
                {
                  id: 'b-end',
                  stepNumber: '4.',
                  text: 'Дуусах',
                  isActive: activePhase === 4,
                  tone: 'sky',
                  onClick: () => onSelectPhase(4),
                },
              ]
        }
      />
    </aside>
  );
}
