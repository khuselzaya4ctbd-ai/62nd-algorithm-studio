import {useState} from 'react';
import {motion, AnimatePresence} from 'motion/react';
import {Eye, Sparkles, Camera} from 'lucide-react';
import {RobotIllustration} from './RobotIllustration';
import type {Direction} from '../types/algorithm';

interface LivingImageStageProps {
  activePhase: number; // 0: Start, 1: Forward 3, 2: Turn Right, 3: Forward 1, 4: End
  isPlaying: boolean;
  onSelectPhase: (phaseIndex: number) => void;
}

const IMAGE_URL = '/assets/aistudio/9f38b4b6-ce4a-49e8-b076-0a74e99c1cc8_801ebaa6.png';

const WHITEBOARD_NODES = [
  {phase: 0, x: 837, y: 93, w: 182, h: 54, rx: 27, color: '#10B981'},
  {phase: 1, x: 754, y: 174, w: 348, h: 56, rx: 14, color: '#0EA5E9'},
  {phase: 2, x: 751, y: 256, w: 354, h: 56, rx: 14, color: '#8B5CF6'},
  {phase: 3, x: 749, y: 337, w: 358, h: 56, rx: 14, color: '#0EA5E9'},
  {phase: 4, x: 833, y: 423, w: 190, h: 54, rx: 27, color: '#10B981'},
];

const SPEECH_LINES = [
  {phase: 1, x: 346, y: 90, w: 256, h: 35},
  {phase: 2, x: 346, y: 126, w: 266, h: 35},
  {phase: 3, x: 346, y: 162, w: 256, h: 35},
];

// Position of the live animated robot overlay across the 3:2 image
function getOverlayRobotState(phase: number): {
  leftPct: string;
  topPct: string;
  dir: Direction;
  moving: boolean;
  turning: boolean;
  celebrating: boolean;
} {
  switch (phase) {
    case 0:
      return {
        leftPct: '29.2%',
        topPct: '82%',
        dir: 'N',
        moving: false,
        turning: false,
        celebrating: false,
      };
    case 1:
      return {
        leftPct: '31.2%',
        topPct: '69%',
        dir: 'N',
        moving: true,
        turning: false,
        celebrating: false,
      };
    case 2:
      return {
        leftPct: '54.4%',
        topPct: '70.5%',
        dir: 'E',
        moving: false,
        turning: true,
        celebrating: false,
      };
    case 3:
      return {
        leftPct: '80.5%',
        topPct: '69%',
        dir: 'N',
        moving: true,
        turning: false,
        celebrating: false,
      };
    case 4:
    default:
      return {
        leftPct: '88.5%',
        topPct: '67.5%',
        dir: 'N',
        moving: false,
        turning: false,
        celebrating: true,
      };
  }
}

export function LivingImageStage({
  activePhase,
  isPlaying,
  onSelectPhase,
}: LivingImageStageProps) {
  const [imageLoaded, setImageLoaded] = useState(true);
  const [showLiveRobot, setShowLiveRobot] = useState(true);
  const [ambientCamera, setAmbientCamera] = useState(true);

  const robotState = getOverlayRobotState(activePhase);

  return (
    <div className="flex flex-col gap-3">
      {/* Stage Canvas */}
      <div className="relative w-full aspect-[3/2] overflow-hidden rounded-xl border border-slate-200 bg-slate-900 shadow-sm">
        {/* Background Photo Layer with optional subtle Ken Burns motion */}
        <div
          className={`relative w-full h-full will-change-transform ${
            ambientCamera && isPlaying ? 'animate-ken-burns' : ''
          }`}
        >
          {imageLoaded ? (
            <img
              src={IMAGE_URL}
              alt="Сурагч алгоритмын үйлдлийн дарааллыг робот болон самбар дээр тайлбарлаж буй зураг"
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

          {/* Subtle dynamic vignette to make highlights pop cleanly */}
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/20 via-transparent to-transparent"
            aria-hidden="true"
          />

          {/* Pixel-mapped SVG Interactive & Animated Overlay (1536 x 1024 coordinate space) */}
          <svg
            viewBox="0 0 1536 1024"
            className="absolute inset-0 w-full h-full"
            preserveAspectRatio="xMidYMid slice"
          >
            <defs>
              <filter id="glowBlue" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="glowEmerald" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="7" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* 1. Speech Bubble Active Line Highlight */}
            {SPEECH_LINES.map((line) => {
              const isActive = activePhase === line.phase;
              return (
                <g key={`speech-${line.phase}`}>
                  {isActive && (
                    <motion.rect
                      x={line.x}
                      y={line.y}
                      width={line.w}
                      height={line.h}
                      rx={10}
                      fill="rgba(14, 165, 233, 0.16)"
                      stroke="#0284C7"
                      strokeWidth="3"
                      initial={{opacity: 0, scale: 0.96}}
                      animate={{opacity: 1, scale: 1}}
                      transition={{duration: 0.25}}
                    />
                  )}
                </g>
              );
            })}

            {/* 2. Whiteboard Flowchart Animated Signal Connectors */}
            {[
              {fromPhase: 0, y1: 148, y2: 173},
              {fromPhase: 1, y1: 230, y2: 255},
              {fromPhase: 2, y1: 312, y2: 336},
              {fromPhase: 3, y1: 393, y2: 422},
            ].map((conn) => {
              const passed = activePhase > conn.fromPhase;
              return (
                <g key={`conn-${conn.fromPhase}`}>
                  {passed && (
                    <line
                      x1="928"
                      y1={conn.y1}
                      x2="928"
                      y2={conn.y2}
                      stroke="#38BDF8"
                      strokeWidth="6"
                      strokeDasharray="6 6"
                      className="animate-dash-flow"
                      filter="url(#glowBlue)"
                    />
                  )}
                </g>
              );
            })}

            {/* 3. Whiteboard Flowchart Interactive Blocks */}
            {WHITEBOARD_NODES.map((node) => {
              const isActive = activePhase === node.phase;
              return (
                <g
                  key={`wb-${node.phase}`}
                  onClick={() => onSelectPhase(node.phase)}
                  className="cursor-pointer"
                >
                  {isActive && (
                    <motion.rect
                      x={node.x - 5}
                      y={node.y - 5}
                      width={node.w + 10}
                      height={node.h + 10}
                      rx={node.rx + 4}
                      fill="none"
                      stroke={node.color}
                      strokeWidth="5"
                      filter="url(#glowBlue)"
                      initial={{opacity: 0.3, scale: 0.98}}
                      animate={{opacity: [0.65, 1, 0.65]}}
                      transition={{duration: 1.4, repeat: Infinity, ease: 'easeInOut'}}
                    />
                  )}
                  <rect
                    x={node.x}
                    y={node.y}
                    width={node.w}
                    height={node.h}
                    rx={node.rx}
                    fill="transparent"
                  />
                </g>
              );
            })}

            {/* 4. Animated Grid Mat Flow Arrows */}
            {/* Station 1 Forward Arrows */}
            <path
              d="M 432 955 L 464 835"
              fill="none"
              stroke={activePhase >= 1 ? '#38BDF8' : 'rgba(56,189,248,0.25)'}
              strokeWidth={activePhase === 1 ? '8' : '5'}
              strokeLinecap="round"
              strokeDasharray="12 12"
              className={activePhase >= 1 ? 'animate-dash-flow' : ''}
              filter={activePhase === 1 ? 'url(#glowBlue)' : undefined}
            />

            {/* Transition 1 -> 2 */}
            <path
              d="M 632 780 L 724 780"
              fill="none"
              stroke={activePhase >= 2 ? '#38BDF8' : 'rgba(56,189,248,0.25)'}
              strokeWidth={activePhase === 2 ? '8' : '5'}
              strokeLinecap="round"
              strokeDasharray="10 10"
              className={activePhase >= 2 ? 'animate-dash-flow' : ''}
              filter={activePhase === 2 ? 'url(#glowBlue)' : undefined}
            />

            {/* Station 2 Curved Turn Arrow */}
            <path
              d="M 835 872 Q 915 905 955 860"
              fill="none"
              stroke={activePhase >= 2 ? '#A78BFA' : 'rgba(167,139,250,0.25)'}
              strokeWidth={activePhase === 2 ? '8' : '5'}
              strokeLinecap="round"
              strokeDasharray="10 10"
              className={activePhase >= 2 ? 'animate-dash-flow' : ''}
              filter={activePhase === 2 ? 'url(#glowBlue)' : undefined}
            />

            {/* Transition 2 -> 3 */}
            <path
              d="M 992 780 L 1078 780"
              fill="none"
              stroke={activePhase >= 3 ? '#38BDF8' : 'rgba(56,189,248,0.25)'}
              strokeWidth={activePhase === 3 ? '8' : '5'}
              strokeLinecap="round"
              strokeDasharray="10 10"
              className={activePhase >= 3 ? 'animate-dash-flow' : ''}
              filter={activePhase === 3 ? 'url(#glowBlue)' : undefined}
            />

            {/* Station 3 Forward Arrows */}
            <path
              d="M 1272 955 L 1252 835"
              fill="none"
              stroke={activePhase >= 3 ? '#38BDF8' : 'rgba(56,189,248,0.25)'}
              strokeWidth={activePhase === 3 ? '8' : '5'}
              strokeLinecap="round"
              strokeDasharray="12 12"
              className={activePhase >= 3 ? 'animate-dash-flow' : ''}
              filter={activePhase === 3 ? 'url(#glowBlue)' : undefined}
            />

            {/* 5. Active Robot Station Floor Rings & Click Targets */}
            {[
              {phase: 1, cx: 482, cy: 765, rx: 95, ry: 28, pillX: 378, pillW: 230},
              {phase: 2, cx: 838, cy: 775, rx: 95, ry: 28, pillX: 698, pillW: 274},
              {phase: 3, cx: 1236, cy: 765, rx: 95, ry: 28, pillX: 1128, pillW: 208},
            ].map((st) => {
              const isActive = activePhase === st.phase;
              return (
                <g
                  key={`station-${st.phase}`}
                  onClick={() => onSelectPhase(st.phase)}
                  className="cursor-pointer"
                >
                  {isActive && (
                    <>
                      <motion.ellipse
                        cx={st.cx}
                        cy={st.cy}
                        rx={st.rx}
                        ry={st.ry}
                        fill="rgba(14, 165, 233, 0.14)"
                        stroke="#38BDF8"
                        strokeWidth="4"
                        filter="url(#glowBlue)"
                        animate={{scale: [0.96, 1.05, 0.96], opacity: [0.7, 1, 0.7]}}
                        transition={{duration: 1.5, repeat: Infinity, ease: 'easeInOut'}}
                      />
                      <rect
                        x={st.pillX - 4}
                        y={504}
                        width={st.pillW + 8}
                        height={94}
                        rx={28}
                        fill="none"
                        stroke="#FACC15"
                        strokeWidth="4.5"
                        filter="url(#glowBlue)"
                      />
                    </>
                  )}
                  {/* Transparent hit target covering label + robot */}
                  <rect
                    x={st.pillX}
                    y={505}
                    width={st.pillW}
                    height={310}
                    rx={20}
                    fill="transparent"
                  />
                </g>
              );
            })}

            {/* 6. Animated Yellow Sparks Over Red Flag */}
            <g className="animate-spark-pulse" style={{transformOrigin: '1470px 495px'}}>
              <line x1="1442" y1="502" x2="1450" y2="452" stroke="#FDE047" strokeWidth="10" strokeLinecap="round" opacity={activePhase >= 3 ? 0.95 : 0.45} />
              <line x1="1474" y1="506" x2="1496" y2="462" stroke="#FDE047" strokeWidth="10" strokeLinecap="round" opacity={activePhase >= 3 ? 0.95 : 0.45} />
              <line x1="1494" y1="528" x2="1526" y2="504" stroke="#FDE047" strokeWidth="10" strokeLinecap="round" opacity={activePhase >= 3 ? 0.95 : 0.45} />
            </g>

            {/* 7. Completion Checkmark & Card Celebration Glow */}
            {activePhase === 4 && (
              <g>
                <motion.circle
                  cx={1286}
                  cy={214}
                  r={64}
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="7"
                  filter="url(#glowEmerald)"
                  initial={{scale: 0.7, opacity: 0}}
                  animate={{scale: [0.95, 1.12, 1], opacity: [0.5, 1, 0.8]}}
                  transition={{duration: 1.2, repeat: Infinity, ease: 'easeInOut'}}
                />
                <motion.rect
                  x={1251}
                  y={184}
                  width={272}
                  height={194}
                  rx={26}
                  fill="none"
                  stroke="#34D399"
                  strokeWidth="5"
                  filter="url(#glowEmerald)"
                  initial={{opacity: 0}}
                  animate={{opacity: [0.4, 1, 0.4]}}
                  transition={{duration: 1.4, repeat: Infinity, ease: 'easeInOut'}}
                />
                {/* Celebration particles */}
                {[
                  {cx: 1210, cy: 140, color: '#FACC15', delay: 0},
                  {cx: 1360, cy: 130, color: '#38BDF8', delay: 0.12},
                  {cx: 1465, cy: 150, color: '#34D399', delay: 0.2},
                  {cx: 1195, cy: 290, color: '#A78BFA', delay: 0.15},
                  {cx: 1495, cy: 405, color: '#FACC15', delay: 0.25},
                ].map((pt, idx) => (
                  <motion.circle
                    key={`spark-${idx}`}
                    cx={pt.cx}
                    cy={pt.cy}
                    r={7}
                    fill={pt.color}
                    initial={{scale: 0, opacity: 0}}
                    animate={{
                      scale: [0, 1.3, 0],
                      opacity: [0, 1, 0],
                      y: [0, -24],
                    }}
                    transition={{
                      duration: 1.5,
                      delay: pt.delay,
                      repeat: Infinity,
                      ease: 'easeOut',
                    }}
                  />
                ))}
              </g>
            )}
          </svg>

          {/* Animated Travelling Robot Overlay on the Classroom Mat */}
          <AnimatePresence>
            {showLiveRobot && (
              <motion.div
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 z-10"
                initial={false}
                animate={{
                  left: robotState.leftPct,
                  top: robotState.topPct,
                }}
                transition={{
                  duration: 0.85,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <div className="relative flex flex-col items-center">
                  <div className="rounded-full bg-sky-400/20 blur-md w-16 h-5 absolute -bottom-1" />
                  <RobotIllustration
                    direction={robotState.dir}
                    isMoving={robotState.moving}
                    isTurning={robotState.turning}
                    isCelebrating={robotState.celebrating}
                    size={76}
                    variant="front-character"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Clean Bottom Scrim Caption Overlay (only current step title — measured 4.5:1 contrast) */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent px-4 pb-3 pt-10 flex items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-medium text-sky-300 tabular-nums">
              Алхам {activePhase + 1} / 5
            </p>
            <p className="text-sm sm:text-base font-semibold text-white truncate">
              {activePhase === 0 && 'Эхлэл — Алгоритмыг эхлүүлэх бэлтгэл'}
              {activePhase === 1 && '1. Урагш 3 алхам — Робот урагш шулуун алхана'}
              {activePhase === 2 && '2. Баруун тийш эргэ — Робот 90° баруун эргэнэ'}
              {activePhase === 3 && '3. Урагш 1 алхам — Робот туг руу ойртоно'}
              {activePhase === 4 && 'Даалгавар амжилттай гүйцэтгэлээ!'}
            </p>
          </div>
        </div>
      </div>

      {/* Subtle Layer Toggle Bar directly beneath the 3:2 stage */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <p className="text-xs text-slate-500">
          Зураг дээрх самбар болон роботын аль ч хэсгийг дарж алхам руу шууд шилжиж болно.
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowLiveRobot((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showLiveRobot
                ? 'bg-sky-50 border-sky-200 text-sky-700'
                : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Хөдөлгөөнт робот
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
