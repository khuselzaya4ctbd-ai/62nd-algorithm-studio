import {useState} from 'react';
import {motion} from 'motion/react';
import {Camera, Sparkles, Repeat} from 'lucide-react';
import type {LoopFrame, LoopNodeId} from '../types/algorithm';

interface LoopLivingStageProps {
  currentFrame: LoopFrame;
  targetCount: number;
  isPlaying: boolean;
  onJumpToNode: (nodeId: LoopNodeId) => void;
}

const LOOP_IMAGE_URL =
  '/assets/aistudio/Robot_Teacher_Explains_Tea-Making_Loops_8168cfbf.png';

export function LoopLivingStage({
  currentFrame,
  targetCount,
  isPlaying,
  onJumpToNode,
}: LoopLivingStageProps) {
  const [imageLoaded, setImageLoaded] = useState(true);
  const [ambientCamera, setAmbientCamera] = useState(true);
  const [showSignals, setShowSignals] = useState(true);

  const {nodeId, iteration, activePass, conditionResult} = currentFrame;

  const orbPos = (() => {
    switch (nodeId) {
      case 'start':
        return {x: 876, y: 178, color: '#0EA5E9'};
      case 'input':
        return {x: 1120, y: 84, color: '#0284C7'};
      case 'condition':
        return {
          x: 876,
          y: 314,
          color: conditionResult === 'false' ? '#10B981' : '#8B5CF6',
        };
      case 'action-1':
        return {x: 876, y: 443, color: '#F59E0B'};
      case 'action-2':
        return {x: 882, y: 541, color: '#F59E0B'};
      case 'loop-back':
        return {x: 647, y: 427, color: '#0EA5E9'};
      case 'end':
        return {x: 1174, y: 453, color: '#10B981'};
    }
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
              src={LOOP_IMAGE_URL}
              alt="IT робот самбар дээр цай хийх давталттай алгоритмыг сурагчдад тайлбарлаж буй зураг"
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

          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/15 to-transparent"
            aria-hidden="true"
          />

          {/* SVG Interactive & Animated Overlay (1536 x 1024) */}
          <svg
            viewBox="0 0 1536 1024"
            className="absolute inset-0 w-full h-full"
            preserveAspectRatio="xMidYMid slice"
          >
            <defs>
              <filter id="loopGlowSky" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="6" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="loopGlowAmber" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="6" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="loopGlowEmerald" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="7" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {showSignals && (
              <>
                {/* 1. IT Robot Chest Badge Glow */}
                <motion.rect
                  x={242}
                  y={454}
                  width={84}
                  height={78}
                  rx={16}
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="4"
                  filter="url(#loopGlowSky)"
                  animate={{opacity: [0.35, 0.9, 0.35]}}
                  transition={{duration: 2.1, repeat: Infinity, ease: 'easeInOut'}}
                />

                {/* 2. Top-left yellow sparks pulse */}
                <g className="animate-spark-pulse" style={{transformOrigin: '42px 110px'}}>
                  <line x1="16" y1="84" x2="46" y2="92" stroke="#FACC15" strokeWidth="7" strokeLinecap="round" />
                  <line x1="18" y1="128" x2="48" y2="122" stroke="#FACC15" strokeWidth="7" strokeLinecap="round" />
                </g>

                {/* 3. Speech Bubble "олон удаа" pulse */}
                {(nodeId === 'action-1' || nodeId === 'action-2' || nodeId === 'loop-back') && (
                  <motion.rect
                    x={132}
                    y={152}
                    width={136}
                    height={44}
                    rx={10}
                    fill="rgba(239, 68, 68, 0.14)"
                    stroke="#EF4444"
                    strokeWidth="3"
                    animate={{opacity: [0.5, 1, 0.5]}}
                    transition={{duration: 1.1, repeat: Infinity}}
                  />
                )}

                {/* 4. Sticky Note Teacup Animated Steam */}
                {iteration > 0 && (
                  <g opacity={Math.min(1, 0.35 + iteration * 0.22)}>
                    {[0, 1, 2].map((wIdx) => (
                      <motion.path
                        key={`steam-${wIdx}`}
                        d={`M ${1388 + wIdx * 18} 195 Q ${1378 + wIdx * 18} 172 ${
                          1392 + wIdx * 18
                        } 150`}
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth="5"
                        strokeLinecap="round"
                        animate={{
                          y: [0, -14, -24],
                          opacity: [0, 0.95, 0],
                        }}
                        transition={{
                          duration: 1.6,
                          delay: wIdx * 0.3,
                          repeat: Infinity,
                          ease: 'easeOut',
                        }}
                      />
                    ))}
                  </g>
                )}

                {/* 5. Whiteboard Animated Loop Flow Connectors */}
                {/* Start -> Diamond */}
                <line
                  x1="876"
                  y1="211"
                  x2="876"
                  y2="242"
                  stroke={nodeId !== 'start' ? '#38BDF8' : 'rgba(56,189,248,0.28)'}
                  strokeWidth={nodeId !== 'start' ? '6' : '4'}
                  strokeDasharray="6 6"
                  className={nodeId !== 'start' ? 'animate-dash-flow' : ''}
                />

                {/* Diamond -> Action 1 (Тийм) */}
                <line
                  x1="876"
                  y1="386"
                  x2="876"
                  y2="411"
                  stroke={
                    nodeId === 'action-1' || nodeId === 'action-2'
                      ? '#F59E0B'
                      : 'rgba(245,158,11,0.28)'
                  }
                  strokeWidth={
                    nodeId === 'action-1' || nodeId === 'action-2' ? '6' : '4'
                  }
                  strokeDasharray="6 6"
                  className={
                    nodeId === 'action-1' || nodeId === 'action-2'
                      ? 'animate-dash-flow'
                      : ''
                  }
                />

                {/* Action 1 -> Action 2 */}
                <line
                  x1="876"
                  y1="474"
                  x2="876"
                  y2="505"
                  stroke={
                    nodeId === 'action-2' || nodeId === 'loop-back'
                      ? '#F59E0B'
                      : 'rgba(245,158,11,0.28)'
                  }
                  strokeWidth={
                    nodeId === 'action-2' || nodeId === 'loop-back' ? '6' : '4'
                  }
                  strokeDasharray="6 6"
                  className={
                    nodeId === 'action-2' || nodeId === 'loop-back'
                      ? 'animate-dash-flow'
                      : ''
                  }
                />

                {/* Loop-back rectangular path: Action 2 left -> up -> Diamond left */}
                <path
                  d="M 737 540 L 647 540 L 647 314 L 720 314"
                  fill="none"
                  stroke={
                    nodeId === 'loop-back'
                      ? '#0EA5E9'
                      : iteration > 0 && nodeId !== 'end'
                      ? 'rgba(14,165,233,0.45)'
                      : 'rgba(148,163,184,0.25)'
                  }
                  strokeWidth={nodeId === 'loop-back' ? '8' : '4.5'}
                  strokeDasharray="10 10"
                  className={
                    nodeId === 'loop-back' ||
                    nodeId === 'action-1' ||
                    nodeId === 'action-2'
                      ? 'animate-dash-flow'
                      : ''
                  }
                  filter={nodeId === 'loop-back' ? 'url(#loopGlowSky)' : undefined}
                />

                {/* Exit Branch (Үгүй -> Дуусах) */}
                <path
                  d="M 1034 314 L 1170 314 L 1170 412"
                  fill="none"
                  stroke={
                    nodeId === 'end' || conditionResult === 'false'
                      ? '#10B981'
                      : 'rgba(148,163,184,0.25)'
                  }
                  strokeWidth={
                    nodeId === 'end' || conditionResult === 'false' ? '7' : '4'
                  }
                  strokeDasharray="8 8"
                  className={
                    nodeId === 'end' || conditionResult === 'false'
                      ? 'animate-dash-flow'
                      : ''
                  }
                  filter={nodeId === 'end' ? 'url(#loopGlowEmerald)' : undefined}
                />
              </>
            )}

            {/* 6. Whiteboard Interactive Blocks & Active Focus Rings */}
            {/* Эхлэл */}
            <g onClick={() => onJumpToNode('start')} className="cursor-pointer">
              {nodeId === 'start' && (
                <motion.rect
                  x={748}
                  y={140}
                  width={257}
                  height={77}
                  rx={38}
                  fill="none"
                  stroke="#0EA5E9"
                  strokeWidth="6"
                  filter="url(#loopGlowSky)"
                  animate={{opacity: [0.65, 1, 0.65]}}
                  transition={{duration: 1.2, repeat: Infinity}}
                />
              )}
              <rect x={754} y={146} width={245} height={65} rx={32} fill="transparent" />
            </g>

            {/* Condition Diamond */}
            <g onClick={() => onJumpToNode('condition')} className="cursor-pointer">
              {nodeId === 'condition' && (
                <motion.polygon
                  points="876,235 1044,314 876,394 712,314"
                  fill={
                    conditionResult === 'false'
                      ? 'rgba(16, 185, 129, 0.14)'
                      : 'rgba(139, 92, 246, 0.14)'
                  }
                  stroke={conditionResult === 'false' ? '#10B981' : '#8B5CF6'}
                  strokeWidth="6"
                  filter="url(#loopGlowSky)"
                  animate={{opacity: [0.65, 1, 0.65]}}
                  transition={{duration: 1.2, repeat: Infinity}}
                />
              )}
              <polygon
                points="876,243 1034,314 876,386 722,314"
                fill="transparent"
              />
            </g>

            {/* Action 1: Ус нэмэх */}
            <g onClick={() => onJumpToNode('action-1')} className="cursor-pointer">
              {nodeId === 'action-1' && (
                <motion.rect
                  x={748}
                  y={406}
                  width={257}
                  height={74}
                  rx={22}
                  fill="rgba(245, 158, 11, 0.14)"
                  stroke="#F59E0B"
                  strokeWidth="6"
                  filter="url(#loopGlowAmber)"
                  animate={{opacity: [0.65, 1, 0.65]}}
                  transition={{duration: 1.2, repeat: Infinity}}
                />
              )}
              <rect x={754} y={412} width={245} height={62} rx={18} fill="transparent" />
            </g>

            {/* Action 2: Сайтар хутгах */}
            <g onClick={() => onJumpToNode('action-2')} className="cursor-pointer">
              {nodeId === 'action-2' && (
                <motion.rect
                  x={731}
                  y={500}
                  width={303}
                  height={82}
                  rx={22}
                  fill="rgba(245, 158, 11, 0.14)"
                  stroke="#F59E0B"
                  strokeWidth="6"
                  filter="url(#loopGlowAmber)"
                  animate={{opacity: [0.65, 1, 0.65]}}
                  transition={{duration: 1.2, repeat: Infinity}}
                />
              )}
              <rect x={737} y={506} width={291} height={70} rx={18} fill="transparent" />
            </g>

            {/* Дуусах */}
            <g onClick={() => onJumpToNode('end')} className="cursor-pointer">
              {nodeId === 'end' && (
                <motion.rect
                  x={1066}
                  y={408}
                  width={216}
                  height={91}
                  rx={22}
                  fill="rgba(16, 185, 129, 0.15)"
                  stroke="#10B981"
                  strokeWidth="6"
                  filter="url(#loopGlowEmerald)"
                  animate={{opacity: [0.65, 1, 0.65]}}
                  transition={{duration: 1.2, repeat: Infinity}}
                />
              )}
              <rect x={1072} y={414} width={204} height={79} rx={18} fill="transparent" />
            </g>

            {/* Checkered Finish Flag Glow on End */}
            {nodeId === 'end' && (
              <motion.circle
                cx={1366}
                cy={412}
                r={70}
                fill="rgba(16, 185, 129, 0.16)"
                stroke="#10B981"
                strokeWidth="4"
                filter="url(#loopGlowEmerald)"
                animate={{scale: [0.95, 1.08, 0.95]}}
                transition={{duration: 1.3, repeat: Infinity}}
                style={{transformOrigin: '1366px 412px'}}
              />
            )}

            {/* 7. Animated Signal Orb */}
            {showSignals && (
              <motion.circle
                r={12}
                fill={orbPos.color}
                stroke="#FFFFFF"
                strokeWidth="4"
                filter="url(#loopGlowSky)"
                animate={{cx: orbPos.x, cy: orbPos.y}}
                transition={{duration: 0.55, ease: [0.16, 1, 0.3, 1]}}
              />
            )}

            {/* 8. Input Parallelogram Callout (Оруулах утга) */}
            <g onClick={() => onJumpToNode('input')} className="cursor-pointer">
              <polygon
                points="1028,48 1254,48 1234,116 1008,116"
                fill={nodeId === 'input' ? '#0284C7' : '#0F172A'}
                fillOpacity="0.9"
                stroke="#38BDF8"
                strokeWidth="3"
              />
              <text
                x={1131}
                y={89}
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="20"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
              >
                Оруулах: N = {targetCount}
              </text>
            </g>

            {/* 9. Live Concrete Comparison Callout near Diamond */}
            <g>
              <rect
                x={1016}
                y={136}
                width={230}
                height={74}
                rx={14}
                fill="#0F172A"
                fillOpacity="0.9"
                stroke={
                  nodeId === 'end' || conditionResult === 'false'
                    ? '#10B981'
                    : '#38BDF8'
                }
                strokeWidth="3"
              />
              <text
                x={1131}
                y={165}
                textAnchor="middle"
                fill="#94A3B8"
                fontSize="16"
                fontWeight="600"
                fontFamily="Plus Jakarta Sans, sans-serif"
              >
                Хутгасан тоо ↔ Зорилт
              </text>
              <text
                x={1131}
                y={196}
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="22"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
              >
                {iteration} &lt; {targetCount} →{' '}
                {iteration < targetCount ? 'Тийм' : 'Үгүй'}
              </text>
            </g>
          </svg>
        </div>

        {/* Bottom Scrim Caption */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 px-4 pb-3 pt-10 flex items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-medium text-sky-300 tabular-nums">
              {activePass > 0
                ? `${activePass}-р давталт / Нийт ${targetCount} удаа`
                : `Эхлэл · Зорилт: ${targetCount} удаа`}
            </p>
            <p className="text-sm sm:text-base font-semibold text-white truncate">
              {currentFrame.title}
            </p>
          </div>
        </div>
      </div>

      {/* Subtle Layer Toggle Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <p className="text-xs text-slate-500">
          Самбар дээрх «Ус нэмэх», «Сайтар хутгах» эсвэл «Дуусах» блокийг дарж шат руу шилжиж болно.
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
            <Repeat className="w-3.5 h-3.5" />
            Давталтын дохио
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
