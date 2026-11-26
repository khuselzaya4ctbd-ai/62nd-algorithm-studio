import {useState} from 'react';
import {CHARACTERS, type CharacterId} from '../data/practiceProblems';
import {RobotIllustration} from './RobotIllustration';

interface CharacterAvatarProps {
  characterId: CharacterId;
  size?: 'sm' | 'md' | 'lg';
}

export function CharacterAvatar({
  characterId,
  size = 'md',
}: CharacterAvatarProps) {
  const [imgError, setImgError] = useState(false);
  const char =
    CHARACTERS.find((c) => c.id === characterId) ?? CHARACTERS[0];

  const boxClass =
    size === 'sm'
      ? 'w-8 h-8'
      : size === 'lg'
        ? 'w-14 h-14'
        : 'w-11 h-11';

  if (char.imageSrc && !imgError) {
    return (
      <img
        src={char.imageSrc}
        alt={char.name}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${boxClass} rounded-full object-cover object-top border border-slate-200 bg-slate-100 shrink-0`}
      />
    );
  }

  if (characterId === 'tea-maker') {
    return (
      <div
        className={`${boxClass} rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0 overflow-hidden`}
        aria-label={char.name}
      >
        <svg viewBox="0 0 48 48" className="w-3/4 h-3/4" aria-hidden="true">
          <rect
            x="10"
            y="10"
            width="28"
            height="22"
            rx="8"
            fill="#0F172A"
            stroke="#38BDF8"
            strokeWidth="2.5"
          />
          <path
            d="M17 19 Q19.5 16 22 19 M26 19 Q28.5 16 31 19"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M20 25 Q24 28 28 25"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <rect x="16" y="34" width="16" height="8" rx="3" fill="#0284C7" />
          <text
            x="24"
            y="40"
            textAnchor="middle"
            fontSize="6.5"
            fontWeight="700"
            fill="#FFFFFF"
          >
            IT
          </text>
        </svg>
      </div>
    );
  }

  const robotSize = size === 'sm' ? 24 : size === 'lg' ? 44 : 34;

  return (
    <div
      className={`${boxClass} rounded-full bg-sky-50 border border-sky-200 flex items-center justify-center shrink-0 p-1 overflow-hidden`}
      aria-label={char.name}
    >
      <RobotIllustration
        variant="front-character"
        direction="S"
        size={robotSize}
      />
    </div>
  );
}
