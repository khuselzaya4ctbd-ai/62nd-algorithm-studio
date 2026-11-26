import {motion} from 'motion/react';
import type {Direction} from '../types/algorithm';

interface RobotIllustrationProps {
  direction: Direction;
  isMoving?: boolean;
  isTurning?: boolean;
  isCelebrating?: boolean;
  size?: number;
  variant?: 'front-character' | 'top-isometric';
}

export function RobotIllustration({
  direction,
  isMoving = false,
  isTurning = false,
  isCelebrating = false,
  size = 84,
  variant = 'front-character',
}: RobotIllustrationProps) {
  // Subtle perspective look for character mode (matches the photo robot)
  const facingOffset =
    direction === 'E' ? 8 : direction === 'W' ? -8 : 0;

  if (variant === 'top-isometric') {
    const rotationDeg =
      direction === 'N' ? 0 : direction === 'E' ? 90 : direction === 'S' ? 180 : 270;

    return (
      <motion.div
        className="relative flex items-center justify-center select-none pointer-events-none"
        style={{width: size, height: size}}
        animate={{
          y: isCelebrating ? [0, -10, 0, -6, 0] : isMoving ? [0, -3, 0] : [0, -1.5, 0],
          rotate: rotationDeg,
        }}
        transition={{
          y: {
            duration: isCelebrating ? 0.8 : isMoving ? 0.35 : 2.2,
            repeat: isCelebrating ? 2 : Infinity,
            ease: 'easeInOut',
          },
          rotate: {
            duration: 0.45,
            ease: [0.16, 1, 0.3, 1],
          },
        }}
      >
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full drop-shadow-[0_10px_14px_rgba(15,23,42,0.22)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="isoBodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#E2E8F0" />
            </linearGradient>
            <linearGradient id="isoVisorGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          </defs>

          {/* Left & Right Blue Wheels */}
          <rect
            x="10"
            y="26"
            width="13"
            height="48"
            rx="6"
            fill="#1E293B"
            stroke="#2563EB"
            strokeWidth="2.5"
          />
          <rect
            x="77"
            y="26"
            width="13"
            height="48"
            rx="6"
            fill="#1E293B"
            stroke="#2563EB"
            strokeWidth="2.5"
          />
          {/* Wheel treads */}
          <line x1="12" y1="38" x2="21" y2="38" stroke="#60A5FA" strokeWidth="2" strokeLinecap="round" />
          <line x1="12" y1="50" x2="21" y2="50" stroke="#60A5FA" strokeWidth="2" strokeLinecap="round" />
          <line x1="12" y1="62" x2="21" y2="62" stroke="#60A5FA" strokeWidth="2" strokeLinecap="round" />
          <line x1="79" y1="38" x2="88" y2="38" stroke="#60A5FA" strokeWidth="2" strokeLinecap="round" />
          <line x1="79" y1="50" x2="88" y2="50" stroke="#60A5FA" strokeWidth="2" strokeLinecap="round" />
          <line x1="79" y1="62" x2="88" y2="62" stroke="#60A5FA" strokeWidth="2" strokeLinecap="round" />

          {/* Main Rounded Chassis */}
          <rect
            x="22"
            y="18"
            width="56"
            height="64"
            rx="22"
            fill="url(#isoBodyGrad)"
            stroke="#CBD5E1"
            strokeWidth="2"
          />

          {/* Forward Visor Window (at top = direction of travel) */}
          <rect
            x="28"
            y="20"
            width="44"
            height="26"
            rx="12"
            fill="url(#isoVisorGrad)"
            stroke="#38BDF8"
            strokeWidth="1.5"
          />

          {/* Happy Cyan LED Eyes */}
          <path
            d="M 37 35 Q 41 28 45 35"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M 55 35 Q 59 28 63 35"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Directional Forward Arrow on Roof/Chassis */}
          <path
            d="M 50 54 L 61 65 L 54.5 65 L 54.5 74 L 45.5 74 L 45.5 65 L 39 65 Z"
            fill="#2563EB"
          />

          {/* Antenna */}
          <circle cx="50" cy="49" r="3.5" fill="#3B82F6" />
          <circle cx="50" cy="49" r="1.5" fill="#DBEAFE" />
        </svg>
      </motion.div>
    );
  }

  // Front-facing character robot (matches the adorable white/blue classroom robot in the photo)
  return (
    <motion.div
      className="relative flex items-center justify-center select-none pointer-events-none"
      style={{width: size, height: size}}
      animate={{
        y: isCelebrating ? [0, -10, 0, -7, 0] : isMoving ? [0, -4, 0] : [0, -2, 0],
        rotate: isTurning ? [0, -6, 6, 0] : 0,
        scale: isCelebrating ? [1, 1.07, 1] : 1,
      }}
      transition={{
        y: {
          duration: isCelebrating ? 0.75 : isMoving ? 0.36 : 2.4,
          repeat: isCelebrating ? 2 : Infinity,
          ease: 'easeInOut',
        },
        rotate: {
          duration: 0.5,
          ease: 'easeInOut',
        },
      }}
    >
      <svg
        viewBox="0 0 120 132"
        className="w-full h-full drop-shadow-[0_8px_14px_rgba(15,23,42,0.28)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="charWhiteBody" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="65%" stopColor="#F1F5F9" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </linearGradient>
          <linearGradient id="charVisor" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#1E293B" />
          </linearGradient>
          <linearGradient id="charWheelBlue" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
        </defs>

        {/* Ground Shadow */}
        <ellipse cx="60" cy="123" rx="34" ry="6" fill="rgba(15,23,42,0.24)" />

        {/* Antenna */}
        <line x1="60" y1="22" x2="60" y2="9" stroke="#2563EB" strokeWidth="4" strokeLinecap="round" />
        <circle cx="60" cy="8" r="5" fill="#3B82F6" />
        <circle cx="58.5" cy="6.5" r="1.8" fill="#BAE6FD" />

        {/* Left Wheel */}
        <rect x="16" y="76" width="16" height="42" rx="8" fill="#1E293B" />
        <ellipse cx="22" cy="97" rx="4.5" ry="15" fill="url(#charWheelBlue)" />

        {/* Right Wheel */}
        <rect x="88" y="76" width="16" height="42" rx="8" fill="#1E293B" />
        <ellipse cx="98" cy="97" rx="4.5" ry="15" fill="url(#charWheelBlue)" />

        {/* Torso / Lower Body */}
        <rect
          x="29"
          y="72"
          width="62"
          height="46"
          rx="18"
          fill="url(#charWhiteBody)"
          stroke="#CBD5E1"
          strokeWidth="1.5"
        />

        {/* Chest Direction Arrow */}
        {direction === 'E' ? (
          <path
            d="M 48 95 L 64 95 L 64 88 L 76 99 L 64 110 L 64 103 L 48 103 Z"
            fill="#2563EB"
          />
        ) : direction === 'W' ? (
          <path
            d="M 72 95 L 56 95 L 56 88 L 44 99 L 56 110 L 56 103 L 72 103 Z"
            fill="#2563EB"
          />
        ) : (
          <path
            d="M 60 83 L 72 96 L 64.5 96 L 64.5 109 L 55.5 109 L 55.5 96 L 48 96 Z"
            fill="#2563EB"
          />
        )}

        {/* Head */}
        <rect
          x="21"
          y="21"
          width="78"
          height="54"
          rx="24"
          fill="url(#charWhiteBody)"
          stroke="#CBD5E1"
          strokeWidth="1.5"
        />

        {/* Side Ear Caps */}
        <rect x="16" y="38" width="7" height="20" rx="3.5" fill="#2563EB" />
        <rect x="97" y="38" width="7" height="20" rx="3.5" fill="#2563EB" />

        {/* Dark Visor */}
        <rect
          x="29"
          y="29"
          width="62"
          height="37"
          rx="16"
          fill="url(#charVisor)"
          stroke="#3B82F6"
          strokeWidth="2"
        />

        {/* Happy Cyan LED Eyes & Smile (shifted slightly with direction) */}
        <g transform={`translate(${facingOffset}, 0)`}>
          <path
            d="M 41 47 Q 46 39 51 47"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M 67 47 Q 72 39 77 47"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M 52 55 Q 59 60 66 55"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </motion.div>
  );
}
