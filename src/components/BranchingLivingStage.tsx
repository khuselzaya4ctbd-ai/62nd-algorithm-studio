import {useState} from 'react';
import {motion} from 'motion/react';
import {Camera, Sparkles, Lightbulb} from 'lucide-react';

interface BranchingLivingStageProps {
  activePhase: number; // 0: Start, 1: Input, 2: Condition, 3: Branch Action, 4: End
  score: number; // 0..100
  isPlaying: boolean;
  onSelectPhase: (phase: number) => void;
  onQuickSetScore: (score: number) => void;
}

const BRANCHING_IMAGE_URL =
  '/assets/aistudio/AI_Robot_Teaches_Branching_Algorithms_79feaef7.png';

export function BranchingLivingStage({
  activePhase,
  score,
  isPlaying,
  onSelectPhase,
  onQuickSetScore,
}: BranchingLivingStageProps) {
  const [imageLoaded, setImageLoaded] = useState(true);
  const [ambientCamera, setAmbientCamera] = useState(true);
  const [showSignals, setShowSignals] = useState(true);

  const isPass = score >= 60;

  // Travelling signal orb position in 1536x1024 space
  const orbPos = (() => {
    if (activePhase === 0) return {x: 901, y: 82, color: '#0EA5E9'};
    if (activePhase === 1) return {x: 901, y: 138, color: '#0284C7'};
    if (activePhase === 2) return {x: 901, y: 244, color: '#38BDF8'};
    if (activePhase === 3) {
      return isPass
        ? {x: 761, y: 440, color: '#10B981'}
        : {x: 1045, y: 440, color: '#EF4444'};
    }
    return {x: 915, y: 603, color: '#0EA5E9'};
  })();

  return (
    <div className="flex flex-col gap-3">
      <div className="relative w-full aspect-[3/2] overflow-hidden rounded-xl border border-slate-200 bg-slate-900 shadow-sm">
        <div
          className={`relative w-full h-full will-change-transform ${
            ambientCamera && isPlaying ? 'animate-ken-burns' : ''
          }`}
        >
          {imageLoaded ? (
            <img
              src={BRANCHING_IMAGE_URL}
              alt="AI робот самбар дээр салаалсан алгоритмыг сурагчдад тайлбарлаж буй зураг"
              referrerPolicy="no-referrer"
              onError={() => setImageLoaded(false)}
              className="w-full h-full object-cover select-none"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 text-slate-600 p-6 text-center">
              <Sparkles className="w-8 h-8 text-sky-600 mb-2" />
              <p className="text-sm font-medium">Зураг ачаалж чадсангүй</p>
            </div>
          )}

          {/* Measured bottom gradient scrim */}
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/15 to-transparent"
            aria-hidden="true"
          />

          {/* SVG Interactive & Animated Overlay (1536 x 1024) */}
          <svg
            viewBox="0 0 1536 1024"
            className="absolute inset-0 w-full h-full"
            preserveAspectRatio="xMidYMid slice"
          >
            <defs>
              <filter id="branchGlowBlue" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="6" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="branchGlowEmerald" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="7" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="branchGlowRed" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="7" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {showSignals && (
              <>
                {/* 1. AI Robot Chest Badge Glow */}
                <motion.rect
                  x={318}
                  y={420}
                  width={92}
                  height={82}
                  rx={18}
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="4"
                  filter="url(#branchGlowBlue)"
                  animate={{opacity: [0.35, 0.9, 0.35]}}
                  transition={{duration: 2.2, repeat: Infinity, ease: 'easeInOut'}}
                />

                {/* 2. Left Poster Mini Diagram Pulse */}
                {activePhase >= 2 && (
                  <g opacity={activePhase === 2 || activePhase === 3 ? 0.95 : 0.45}>
                    <rect
                      x={130}
                      y={332}
                      width={66}
                      height={36}
                      rx={6}
                      fill="none"
                      stroke="#F59E0B"
                      strokeWidth="3.5"
                    />
                    {isPass ? (
                      <rect
                        x={68}
                        y={422}
                        width={66}
                        height={36}
                        rx={6}
                        fill="rgba(16, 185, 129, 0.25)"
                        stroke="#10B981"
                        strokeWidth="4"
                      />
                    ) : (
                      <rect
                        x={182}
                        y={422}
                        width={66}
                        height={36}
                        rx={6}
                        fill="rgba(239, 68, 68, 0.25)"
                        stroke="#EF4444"
                        strokeWidth="4"
                      />
                    )}
                  </g>
                )}

                {/* 3. Top-Right Idea Lightbulb Radiant Glow */}
                <motion.circle
                  cx={1408}
                  cy={95}
                  r={72}
                  fill="rgba(250, 204, 21, 0.16)"
                  stroke="#FACC15"
                  strokeWidth="3"
                  animate={{
                    scale: activePhase >= 3 ? [0.95, 1.08, 0.95] : [0.96, 1, 0.96],
                    opacity: activePhase >= 3 ? [0.45, 0.95, 0.45] : [0.2, 0.45, 0.2],
                  }}
                  transition={{duration: 1.8, repeat: Infinity, ease: 'easeInOut'}}
                  style={{transformOrigin: '1408px 95px'}}
                />

                {/* 4. Whiteboard Animated Flow Connectors */}
                {/* Start -> Diamond */}
                <line
                  x1="901"
                  y1="123"
                  x2="901"
                  y2="154"
                  stroke={activePhase >= 1 ? '#38BDF8' : 'rgba(56,189,248,0.25)'}
                  strokeWidth={activePhase >= 1 ? '6' : '4'}
                  strokeDasharray="6 6"
                  className={activePhase >= 1 ? 'animate-dash-flow' : ''}
                  filter={activePhase >= 1 ? 'url(#branchGlowBlue)' : undefined}
                />

                {/* YES Branch Connector (Left: Тийм -> Тэнцсэн -> Дуусах) */}
                <path
                  d="M 749 275 L 749 392"
                  fill="none"
                  stroke={
                    activePhase >= 3 && isPass ? '#10B981' : 'rgba(148,163,184,0.28)'
                  }
                  strokeWidth={activePhase >= 3 && isPass ? '7' : '4'}
                  strokeDasharray="8 8"
                  className={activePhase >= 3 && isPass ? 'animate-dash-flow' : ''}
                  filter={activePhase >= 3 && isPass ? 'url(#branchGlowEmerald)' : undefined}
                />
                <path
                  d="M 761 486 L 761 534 L 901 534 L 901 560"
                  fill="none"
                  stroke={
                    activePhase >= 4 && isPass ? '#10B981' : 'rgba(148,163,184,0.28)'
                  }
                  strokeWidth={activePhase >= 4 && isPass ? '7' : '4'}
                  strokeDasharray="8 8"
                  className={activePhase >= 4 && isPass ? 'animate-dash-flow' : ''}
                  filter={activePhase >= 4 && isPass ? 'url(#branchGlowEmerald)' : undefined}
                />

                {/* NO Branch Connector (Right: Үгүй -> Тэнцсэнгүй -> Дуусах) */}
                <path
                  d="M 998 282 L 1068 318 L 1068 392"
                  fill="none"
                  stroke={
                    activePhase >= 3 && !isPass ? '#EF4444' : 'rgba(148,163,184,0.28)'
                  }
                  strokeWidth={activePhase >= 3 && !isPass ? '7' : '4'}
                  strokeDasharray="8 8"
                  className={activePhase >= 3 && !isPass ? 'animate-dash-flow' : ''}
                  filter={activePhase >= 3 && !isPass ? 'url(#branchGlowRed)' : undefined}
                />
                <path
                  d="M 1045 486 L 1045 534 L 901 534 L 901 560"
                  fill="none"
                  stroke={
                    activePhase >= 4 && !isPass ? '#EF4444' : 'rgba(148,163,184,0.28)'
                  }
                  strokeWidth={activePhase >= 4 && !isPass ? '7' : '4'}
                  strokeDasharray="8 8"
                  className={activePhase >= 4 && !isPass ? 'animate-dash-flow' : ''}
                  filter={activePhase >= 4 && !isPass ? 'url(#branchGlowRed)' : undefined}
                />
              </>
            )}

            {/* 5. Whiteboard Interactive Nodes & Active Highlights */}
            {/* Эхлэл */}
            <g onClick={() => onSelectPhase(0)} className="cursor-pointer">
              {activePhase === 0 && (
                <motion.rect
                  x={744}
                  y={36}
                  width={314}
                  height={93}
                  rx={46}
                  fill="none"
                  stroke="#0EA5E9"
                  strokeWidth="6"
                  filter="url(#branchGlowBlue)"
                  animate={{opacity: [0.65, 1, 0.65]}}
                  transition={{duration: 1.3, repeat: Infinity}}
                />
              )}
              <rect x={750} y={42} width={302} height={81} rx={40} fill="transparent" />
            </g>

            {/* Condition Diamond: Нийт оноо >= 60 уу? */}
            <g onClick={() => onSelectPhase(2)} className="cursor-pointer">
              {activePhase === 2 && (
                <motion.polygon
                  points="901,146 1076,244 901,341 725,244"
                  fill="rgba(14, 165, 233, 0.14)"
                  stroke="#0284C7"
                  strokeWidth="6"
                  filter="url(#branchGlowBlue)"
                  animate={{opacity: [0.65, 1, 0.65]}}
                  transition={{duration: 1.3, repeat: Infinity}}
                />
              )}
              <polygon
                points="901,155 1065,244 901,332 736,244"
                fill="transparent"
              />
            </g>

            {/* Тийм / Үгүй label highlights */}
            {activePhase >= 2 && (
              <>
                <rect
                  x={630}
                  y={254}
                  width={84}
                  height={42}
                  rx={10}
                  fill={isPass ? 'rgba(16, 185, 129, 0.2)' : 'transparent'}
                  stroke={isPass ? '#10B981' : 'transparent'}
                  strokeWidth="3.5"
                />
                <rect
                  x={1094}
                  y={254}
                  width={84}
                  height={42}
                  rx={10}
                  fill={!isPass ? 'rgba(239, 68, 68, 0.2)' : 'transparent'}
                  stroke={!isPass ? '#EF4444' : 'transparent'}
                  strokeWidth="3.5"
                />
              </>
            )}

            {/* Тэнцсэн (Green Box - Left) */}
            <g
              onClick={() => {
                if (score < 60) onQuickSetScore(85);
                onSelectPhase(3);
              }}
              className="cursor-pointer"
            >
              {activePhase === 3 && isPass && (
                <motion.rect
                  x={643}
                  y={387}
                  width={236}
                  height={106}
                  rx={22}
                  fill="rgba(16, 185, 129, 0.15)"
                  stroke="#10B981"
                  strokeWidth="6"
                  filter="url(#branchGlowEmerald)"
                  animate={{opacity: [0.65, 1, 0.65]}}
                  transition={{duration: 1.3, repeat: Infinity}}
                />
              )}
              <rect x={650} y={394} width={222} height={92} rx={18} fill="transparent" />
            </g>

            {/* Тэнцсэнгүй (Red Box - Right) */}
            <g
              onClick={() => {
                if (score >= 60) onQuickSetScore(45);
                onSelectPhase(3);
              }}
              className="cursor-pointer"
            >
              {activePhase === 3 && !isPass && (
                <motion.rect
                  x={915}
                  y={387}
                  width={260}
                  height={106}
                  rx={22}
                  fill="rgba(239, 68, 68, 0.15)"
                  stroke="#EF4444"
                  strokeWidth="6"
                  filter="url(#branchGlowRed)"
                  animate={{opacity: [0.65, 1, 0.65]}}
                  transition={{duration: 1.3, repeat: Infinity}}
                />
              )}
              <rect x={922} y={394} width={246} height={92} rx={18} fill="transparent" />
            </g>

            {/* Дуусах */}
            <g onClick={() => onSelectPhase(4)} className="cursor-pointer">
              {activePhase === 4 && (
                <motion.rect
                  x={771}
                  y={554}
                  width={288}
                  height={99}
                  rx={48}
                  fill="rgba(14, 165, 233, 0.14)"
                  stroke="#0EA5E9"
                  strokeWidth="6"
                  filter="url(#branchGlowBlue)"
                  animate={{opacity: [0.65, 1, 0.65]}}
                  transition={{duration: 1.3, repeat: Infinity}}
                />
              )}
              <rect x={778} y={561} width={274} height={85} rx={42} fill="transparent" />
            </g>

            {/* 6. Live Animated Signal Orb Travelling Along the Active Flowchart Path */}
            {showSignals && (
              <motion.circle
                r={12}
                fill={orbPos.color}
                stroke="#FFFFFF"
                strokeWidth="4"
                filter="url(#branchGlowBlue)"
                animate={{cx: orbPos.x, cy: orbPos.y}}
                transition={{duration: 0.65, ease: [0.16, 1, 0.3, 1]}}
              />
            )}

            {/* 7. Input Parallelogram Callout (Phase 1+) */}
            {activePhase >= 1 && (
              <g onClick={() => onSelectPhase(1)} className="cursor-pointer">
                <polygon
                  points="1102,42 1326,42 1304,104 1080,104"
                  fill={activePhase === 1 ? '#0284C7' : '#0F172A'}
                  fillOpacity="0.92"
                  stroke="#38BDF8"
                  strokeWidth="3"
                />
                <text
                  x={1204}
                  y={79}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="20"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  Оруулах: оноо = {score}
                </text>
              </g>
            )}

            {/* 8. Live Score Condition Evaluation Callout near Diamond */}
            {activePhase >= 2 && (
              <g>
                <rect
                  x={1082}
                  y={142}
                  width={220}
                  height={62}
                  rx={14}
                  fill="#0F172A"
                  fillOpacity="0.88"
                  stroke={isPass ? '#10B981' : '#EF4444'}
                  strokeWidth="3"
                />
                <text
                  x={1192}
                  y={181}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="24"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {score} ≥ 60 → {isPass ? 'Тийм' : 'Үгүй'}
                </text>
              </g>
            )}
          </svg>
        </div>

        {/* Bottom Scrim Caption */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 px-4 pb-3 pt-10 flex items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-medium text-sky-300 tabular-nums">
              Алхам {activePhase + 1} / 5 · Оруулсан утга: {score} оноо
            </p>
            <p className="text-sm sm:text-base font-semibold text-white truncate">
              {activePhase === 0 && 'Эхлэл — Алгоритмыг эхлүүлэх бэлтгэл'}
              {activePhase === 1 && `Оруулах утга — Гараас оноо = ${score} гэж оруулна`}
              {activePhase === 2 &&
                `Нөхцөл шалгах — ${score} ≥ 60 уу? Хариу: ${isPass ? 'Тийм (Үнэн)' : 'Үгүй (Худал)'}`}
              {activePhase === 3 &&
                (isPass
                  ? 'Тийм салаа — «Тэнцсэн» үйлдэл гүйцэтгэгдэж байна'
                  : 'Үгүй салаа — «Тэнцсэнгүй» үйлдэл гүйцэтгэгдэж байна')}
              {activePhase === 4 &&
                'Дуусах — Хоёр салаа нэг цэгт нийлж алгоритм дууслаа'}
            </p>
          </div>
        </div>
      </div>

      {/* Subtle Layer Toggle Bar beneath the 3:2 stage */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <p className="text-xs text-slate-500">
          Самбар дээрх «Тэнцсэн» эсвэл «Тэнц эгүй» блокийг дарж салаа бүрийн хөдөлгөөнийг харна уу.
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowSignals((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showSignals
                ? 'bg-sky-50 border-sky-200 text-sky-700'
                : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5" />
            Урсгал дохио
          </button>
          <button
            type="button"
            onClick={() => setAmbientCamera((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              ambientCamera
                ? 'bg-sky-50 border-sky-200 text-sky-700'
                : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            Камерын хөдөлгөөн
          </button>
        </div>
      </div>
    </div>
  );
}
