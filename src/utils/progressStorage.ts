import type {CharacterId} from '../data/practiceProblems';

export interface LocalStudentProgress {
  displayName: string;
  characterId: CharacterId;
  score: number;
  solvedIds: string[];
  createdCount: number;
}

const STORAGE_KEY = 'algo_studio_progress_v1';

const DEFAULT_PROGRESS: LocalStudentProgress = {
  displayName: 'Сурагч',
  characterId: 'robot-ai',
  score: 0,
  solvedIds: [],
  createdCount: 0,
};

export function loadLocalProgress(): LocalStudentProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<LocalStudentProgress>;
    return {
      displayName:
        typeof parsed.displayName === 'string' && parsed.displayName.trim()
          ? parsed.displayName.trim().slice(0, 80)
          : 'Сурагч',
      characterId:
        parsed.characterId === 'robot-ai' ||
        parsed.characterId === 'tutor-girl' ||
        parsed.characterId === 'robo-explorer' ||
        parsed.characterId === 'tea-maker'
          ? parsed.characterId
          : 'robot-ai',
      score:
        typeof parsed.score === 'number' && Number.isFinite(parsed.score)
          ? Math.max(0, Math.min(100000, Math.round(parsed.score)))
          : 0,
      solvedIds: Array.isArray(parsed.solvedIds)
        ? parsed.solvedIds
            .filter((id): id is string => typeof id === 'string' && id.length > 0 && id.length <= 64)
            .slice(0, 100)
        : [],
      createdCount:
        typeof parsed.createdCount === 'number' && Number.isFinite(parsed.createdCount)
          ? Math.max(0, Math.min(1000, Math.round(parsed.createdCount)))
          : 0,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveLocalProgress(progress: LocalStudentProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export interface StudentLevelInfo {
  title: string;
  nextMilestoneLabel: string;
  percent: number;
}

export function getStudentLevelInfo(
  solvedCount: number,
  totalCount: number,
): StudentLevelInfo {
  const safeTotal = Math.max(1, totalCount);
  const percent = Math.min(100, Math.round((solvedCount / safeTotal) * 100));

  if (percent >= 85) {
    return {
      title: 'Алгоритмын мастер',
      nextMilestoneLabel: 'Бүх үндсэн шатыг амжилттай дүүргэж байна',
      percent,
    };
  }
  if (percent >= 55) {
    return {
      title: 'Логик судлаач',
      nextMilestoneLabel: `Мастер түвшинд хүрэхэд ${Math.max(1, Math.ceil(safeTotal * 0.85) - solvedCount)} бодлого үлдлээ`,
      percent,
    };
  }
  if (percent >= 25) {
    return {
      title: 'Алгоритм зохиогч',
      nextMilestoneLabel: `Логик судлаач болоход ${Math.max(1, Math.ceil(safeTotal * 0.55) - solvedCount)} бодлого үлдлээ`,
      percent,
    };
  }
  return {
    title: 'Эхлэн суралцагч',
    nextMilestoneLabel: `Алгоритм зохиогч болоход ${Math.max(1, Math.ceil(safeTotal * 0.25) - solvedCount)} бодлого үлдлээ`,
    percent,
  };
}
