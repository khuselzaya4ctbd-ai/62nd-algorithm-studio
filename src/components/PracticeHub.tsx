import {useEffect, useMemo, useRef, useState, type FormEvent} from 'react';
import type {User} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  ArrowDown,
  ArrowUp,
  Award,
  BarChart3,
  BookOpen,
  BookOpenCheck,
  CheckCircle2,
  FolderPlus,
  ListOrdered,
  LogOut,
  Pause,
  Play,
  PlusCircle,
  RotateCcw,
  Send,
  Shapes,
  Trash2,
  Users,
  XCircle,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  CHARACTERS,
  CURATED_PROBLEMS,
  DIFFICULTY_LABELS,
  DIFFICULTY_ORDER,
  getChoiceMistakeDiagnosis,
  type AlgorithmProblem,
  type CharacterId,
  type ProblemCategory,
  type ProblemDifficulty,
} from '../data/practiceProblems';
import {
  BRANCHING_PRACTICE_CHALLENGES,
  LINEAR_PRACTICE_CHALLENGES,
  LOOP_PRACTICE_CHALLENGES,
  type LessonTopic,
} from '../types/algorithm';
import {
  db,
  googleSignIn,
  handleFirestoreError,
  logoutGoogle,
  OperationType,
  testFirestoreConnection,
} from '../lib/firebase';
import {
  createAlgorithmCourseWork,
  listCourses,
  listCourseStudents,
  listCourseWork,
  listStudentSubmissions,
  postCourseAnnouncement,
  turnInSubmission,
  updateSubmissionGrade,
  type ClassroomCourse,
  type ClassroomCourseWork,
  type ClassroomStudent,
  type ClassroomSubmission,
} from '../services/classroomService';
import {
  getStudentLevelInfo,
  loadLocalProgress,
  saveLocalProgress,
  type LocalStudentProgress,
} from '../utils/progressStorage';
import {playErrorBump, playStepSound, playSuccessChime} from '../utils/sound';
import {CharacterAvatar} from './CharacterAvatar';
import {FlowConnector, FlowgorithmBlock, type FlowgorithmKind} from './FlowgorithmBlock';

interface PracticeHubProps {
  user: User | null;
  accessToken: string | null;
  soundEnabled: boolean;
  onAuthUpdated: (user: User | null, token: string | null) => void;
  onProgressUpdated?: (progress: LocalStudentProgress) => void;
  onOpenLesson?: (topic: LessonTopic, reason: string) => void;
}

type HubSection = 'solve' | 'create' | 'progress' | 'classroom';
type FilterTab = 'all' | ProblemCategory | 'olympiad' | 'custom';

interface StudentProfileDoc {
  uid: string;
  displayName: string;
  characterId: CharacterId;
  score: number;
  solvedIds: string[];
  createdCount: number;
}

interface ClassroomReportDoc {
  id: string;
  uid: string;
  courseId: string;
  courseName: string;
  studentName: string;
  characterId: CharacterId;
  score: number;
  solvedCount: number;
  customCreatedCount: number;
  note: string;
}

interface PendingConfirmAction {
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => Promise<void>;
}

const OPTION_LETTERS = ['А', 'Б', 'В', 'Г'] as const;

const DIFFICULTY_BADGE_CLASS: Record<ProblemDifficulty, string> = {
  easy: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  medium: 'bg-amber-50 text-amber-800 border-amber-200',
  hard: 'bg-rose-50 text-rose-700 border-rose-200',
};

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
}

export function PracticeHub({
  user,
  accessToken,
  soundEnabled,
  onAuthUpdated,
  onProgressUpdated,
  onOpenLesson,
}: PracticeHubProps) {
  const [section, setSection] = useState<HubSection>('solve');
  const [filterTab, setFilterTab] = useState<FilterTab>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<
    'all' | ProblemDifficulty
  >('all');

  // Student profile & local fallback state initialized from localStorage
  const initialLocal = useMemo(() => loadLocalProgress(), []);
  const [displayName, setDisplayName] = useState(initialLocal.displayName);
  const [characterId, setCharacterId] = useState<CharacterId>(
    initialLocal.characterId,
  );
  const [score, setScore] = useState(initialLocal.score);
  const [solvedIds, setSolvedIds] = useState<string[]>(initialLocal.solvedIds);
  const [createdCount, setCreatedCount] = useState(initialLocal.createdCount);
  const [profileLoaded, setProfileLoaded] = useState(false);

  // Problem solving state (both 4-choice and interactive builder)
  const [selectedProblemId, setSelectedProblemId] = useState<string>(
    CURATED_PROBLEMS[0].id,
  );
  const [chosenOption, setChosenOption] = useState<number | null>(null);
  const [answerFeedback, setAnswerFeedback] = useState<
    'idle' | 'correct' | 'wrong'
  >('idle');
  const [builderModeView, setBuilderModeView] = useState<'blocks' | 'verbal'>(
    'blocks',
  );
  const [builderInputVal, setBuilderInputVal] = useState('');
  const [builderOrderIds, setBuilderOrderIds] = useState<string[]>([]);
  const [builderWrongReason, setBuilderWrongReason] = useState<string | null>(
    null,
  );
  const [builderExecState, setBuilderExecState] = useState<
    'idle' | 'running' | 'done'
  >('idle');
  const [builderExecStepIdx, setBuilderExecStepIdx] = useState<number | null>(
    null,
  );
  const [builderTraceLines, setBuilderTraceLines] = useState<string[]>([]);
  const [builderFailedStepIdx, setBuilderFailedStepIdx] = useState<
    number | null
  >(null);
  const builderTimerRef = useRef<number | null>(null);

  // Custom peer problems from Firestore
  const [customProblems, setCustomProblems] = useState<AlgorithmProblem[]>([]);
  const [problemsLoading, setProblemsLoading] = useState(false);

  // Create problem form state
  const [newCategory, setNewCategory] = useState<ProblemCategory>('linear');
  const [newTitle, setNewTitle] = useState('');
  const [newPrompt, setNewPrompt] = useState('');
  const [opt0, setOpt0] = useState('');
  const [opt1, setOpt1] = useState('');
  const [opt2, setOpt2] = useState('');
  const [opt3, setOpt3] = useState('');
  const [newCorrectIdx, setNewCorrectIdx] = useState(0);
  const [newExplanation, setNewExplanation] = useState('');
  const [isPublishing, setIsPublishing] = useState(false);
  const [createStatusMsg, setCreateStatusMsg] = useState<string | null>(null);

  // Auth & Google Classroom state
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [courses, setCourses] = useState<ClassroomCourse[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [courseWorkList, setCourseWorkList] = useState<ClassroomCourseWork[]>([]);
  const [selectedWorkId, setSelectedWorkId] = useState<string>('');
  const [roster, setRoster] = useState<ClassroomStudent[]>([]);
  const [submissions, setSubmissions] = useState<ClassroomSubmission[]>([]);
  const [reports, setReports] = useState<ClassroomReportDoc[]>([]);
  const [studentNote, setStudentNote] = useState('');
  const [classroomBusy, setClassroomBusy] = useState(false);
  const [classroomStatus, setClassroomStatus] = useState<string | null>(null);
  const [classroomError, setClassroomError] = useState<string | null>(null);

  // Mandatory confirmation dialog for mutating / destructive operations
  const [confirmModal, setConfirmModal] = useState<PendingConfirmAction | null>(
    null,
  );
  const [confirmBusy, setConfirmBusy] = useState(false);

  useEffect(() => {
    void testFirestoreConnection();
  }, []);

  // Load or initialize student profile when authenticated, merging with local progress
  useEffect(() => {
    if (!user) {
      setProfileLoaded(false);
      return;
    }

    let cancelled = false;
    const profilePath = `studentProfiles/${user.uid}`;
    const ref = doc(db, 'studentProfiles', user.uid);

    const loadOrCreateProfile = async () => {
      try {
        const local = loadLocalProgress();
        const snap = await getDoc(ref);
        if (cancelled) return;

        if (snap.exists()) {
          const data = snap.data() as Partial<StudentProfileDoc>;
          const mergedName = (
            data.displayName?.trim() ||
            (local.displayName !== 'Сурагч' ? local.displayName : '') ||
            user.displayName?.trim() ||
            'Сурагч'
          ).slice(0, 80);
          const mergedChar: CharacterId =
            data.characterId || local.characterId || 'robot-ai';
          const serverSolved = Array.isArray(data.solvedIds)
            ? data.solvedIds
            : [];
          const mergedSolved = Array.from(
            new Set([...serverSolved, ...local.solvedIds]),
          ).slice(0, 100);
          const mergedScore = Math.min(
            100000,
            Math.max(
              typeof data.score === 'number' ? data.score : 0,
              local.score,
            ),
          );
          const mergedCreated = Math.min(
            1000,
            Math.max(
              typeof data.createdCount === 'number' ? data.createdCount : 0,
              local.createdCount,
            ),
          );

          setDisplayName(mergedName);
          setCharacterId(mergedChar);
          setScore(mergedScore);
          setSolvedIds(mergedSolved);
          setCreatedCount(mergedCreated);

          const mergedProgress: LocalStudentProgress = {
            displayName: mergedName,
            characterId: mergedChar,
            score: mergedScore,
            solvedIds: mergedSolved,
            createdCount: mergedCreated,
          };
          saveLocalProgress(mergedProgress);
          onProgressUpdated?.(mergedProgress);

          if (
            mergedSolved.length > serverSolved.length ||
            mergedScore > (typeof data.score === 'number' ? data.score : 0)
          ) {
            await updateDoc(ref, {
              solvedIds: mergedSolved,
              score: mergedScore,
              updatedAt: serverTimestamp(),
            });
          }
        } else {
          const initialName = (
            (local.displayName !== 'Сурагч' ? local.displayName : '') ||
            user.displayName?.trim() ||
            'Сурагч'
          ).slice(0, 80);
          setDisplayName(initialName);
          setCharacterId(local.characterId);
          setScore(local.score);
          setSolvedIds(local.solvedIds);
          setCreatedCount(local.createdCount);

          await setDoc(ref, {
            uid: user.uid,
            displayName: initialName,
            characterId: local.characterId,
            score: local.score,
            solvedIds: local.solvedIds,
            createdCount: local.createdCount,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });

          const synced: LocalStudentProgress = {
            ...local,
            displayName: initialName,
          };
          saveLocalProgress(synced);
          onProgressUpdated?.(synced);
        }
        setProfileLoaded(true);
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, profilePath);
      }
    };

    void loadOrCreateProfile();
    return () => {
      cancelled = true;
    };
  }, [user]);

  // Listen to published peer-authored problems when signed in
  useEffect(() => {
    if (!user) {
      setCustomProblems([]);
      return;
    }

    setProblemsLoading(true);
    const q = query(
      collection(db, 'customProblems'),
      where('isPublished', '==', true),
      orderBy('createdAt', 'desc'),
    );

    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const items: AlgorithmProblem[] = snapshot.docs.map((d) => {
          const data = d.data() as Record<string, unknown>;
          const opts = Array.isArray(data.options)
            ? (data.options as string[])
            : ['', '', '', ''];
          return {
            id: d.id,
            category: (data.category as ProblemCategory) || 'linear',
            title: String(data.title ?? ''),
            prompt: String(data.prompt ?? ''),
            options: [
              String(opts[0] ?? ''),
              String(opts[1] ?? ''),
              String(opts[2] ?? ''),
              String(opts[3] ?? ''),
            ],
            correctIndex: Number(data.correctIndex ?? 0),
            explanation: String(data.explanation ?? ''),
            points: Number(data.points ?? 10),
            isCustom: true,
            authorUid: String(data.authorUid ?? ''),
            authorName: String(data.authorName ?? 'Сурагч'),
            authorCharacterId:
              (data.authorCharacterId as CharacterId) || 'robot-ai',
          };
        });
        setCustomProblems(items);
        setProblemsLoading(false);
      },
      (err) => {
        setProblemsLoading(false);
        handleFirestoreError(err, OperationType.LIST, 'customProblems');
      },
    );

    return () => unsub();
  }, [user]);

  // Listen to classroom reports visible to current user (own reports or teacher/admin)
  useEffect(() => {
    if (!user) {
      setReports([]);
      return;
    }

    const isTeacherAdmin =
      user.email === 'uranchimeg523g@moes.edu.mn' && user.emailVerified;

    const q = isTeacherAdmin
      ? query(collection(db, 'classroomReports'), orderBy('updatedAt', 'desc'))
      : query(
          collection(db, 'classroomReports'),
          where('uid', '==', user.uid),
        );

    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: ClassroomReportDoc[] = snap.docs.map((d) => {
          const data = d.data() as Record<string, unknown>;
          return {
            id: d.id,
            uid: String(data.uid ?? ''),
            courseId: String(data.courseId ?? ''),
            courseName: String(data.courseName ?? ''),
            studentName: String(data.studentName ?? ''),
            characterId: (data.characterId as CharacterId) || 'robot-ai',
            score: Number(data.score ?? 0),
            solvedCount: Number(data.solvedCount ?? 0),
            customCreatedCount: Number(data.customCreatedCount ?? 0),
            note: String(data.note ?? ''),
          };
        });
        setReports(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'classroomReports');
      },
    );

    return () => unsub();
  }, [user]);

  // Load Google Classroom courses whenever accessToken becomes available
  useEffect(() => {
    if (!accessToken) {
      setCourses([]);
      setCourseWorkList([]);
      setRoster([]);
      setSubmissions([]);
      return;
    }
    void handleRefreshCourses(accessToken);
  }, [accessToken]);

  const allProblems = useMemo(
    () => [...CURATED_PROBLEMS, ...customProblems],
    [customProblems],
  );

  const olympiadCount = useMemo(
    () => allProblems.filter((p) => p.isOlympiad).length,
    [allProblems],
  );

  const filteredProblems = useMemo(() => {
    const byCategory =
      filterTab === 'all'
        ? allProblems
        : filterTab === 'custom'
          ? allProblems.filter((p) => p.isCustom)
          : filterTab === 'olympiad'
            ? allProblems.filter((p) => p.isOlympiad)
            : allProblems.filter((p) => p.category === filterTab);

    const byDifficulty =
      difficultyFilter === 'all'
        ? byCategory
        : byCategory.filter(
            (p) => (p.difficulty ?? 'medium') === difficultyFilter,
          );

    return [...byDifficulty].sort(
      (a, b) =>
        DIFFICULTY_ORDER[a.difficulty ?? 'medium'] -
        DIFFICULTY_ORDER[b.difficulty ?? 'medium'],
    );
  }, [allProblems, filterTab, difficultyFilter]);

  const activeProblem = useMemo(
    () =>
      filteredProblems.find((p) => p.id === selectedProblemId) ??
      filteredProblems[0] ??
      null,
    [filteredProblems, selectedProblemId],
  );

  const activeCharacter =
    CHARACTERS.find((c) => c.id === characterId) ?? CHARACTERS[0];

  const clearBuilderExecution = () => {
    if (builderTimerRef.current !== null) {
      window.clearTimeout(builderTimerRef.current);
      builderTimerRef.current = null;
    }
    setBuilderExecState('idle');
    setBuilderExecStepIdx(null);
    setBuilderTraceLines([]);
    setBuilderFailedStepIdx(null);
  };

  // Keep builder state synchronized when activeProblem changes
  useEffect(() => {
    clearBuilderExecution();
    if (activeProblem?.mode === 'builder' && activeProblem.builderSteps) {
      setBuilderInputVal(activeProblem.builderDefaultInput ?? '');
      setBuilderOrderIds(activeProblem.builderSteps.map((s) => s.id));
      setBuilderWrongReason(null);
    }
  }, [activeProblem?.id]);

  useEffect(() => {
    return () => {
      if (builderTimerRef.current !== null) {
        window.clearTimeout(builderTimerRef.current);
      }
    };
  }, []);

  // Unified progress counts for Миний ахиц
  const practiceSimChallenges = useMemo(
    () => [
      ...LINEAR_PRACTICE_CHALLENGES.map((c) => ({
        id: `prac_${c.id}`,
        title: c.title,
      })),
      ...BRANCHING_PRACTICE_CHALLENGES.map((c) => ({
        id: `prac_${c.id}`,
        title: c.title,
      })),
      ...LOOP_PRACTICE_CHALLENGES.map((c) => ({
        id: `prac_${c.id}`,
        title: c.title,
      })),
    ],
    [],
  );

  const hubSolvedCount = useMemo(
    () => allProblems.filter((p) => solvedIds.includes(p.id)).length,
    [allProblems, solvedIds],
  );
  const simSolvedCount = useMemo(
    () => practiceSimChallenges.filter((c) => solvedIds.includes(c.id)).length,
    [practiceSimChallenges, solvedIds],
  );
  const totalTrackableCount = allProblems.length + practiceSimChallenges.length;
  const totalSolvedAllCount = hubSolvedCount + simSolvedCount;
  const studentLevel = useMemo(
    () => getStudentLevelInfo(totalSolvedAllCount, totalTrackableCount),
    [totalSolvedAllCount, totalTrackableCount],
  );

  const persistProfileUpdates = async (
    nextName: string,
    nextChar: CharacterId,
    nextScore: number,
    nextSolved: string[],
    nextCreatedCount: number,
  ) => {
    const cleanName = nextName.trim().slice(0, 80) || 'Сурагч';
    const boundedScore = Math.max(0, Math.min(100000, nextScore));
    const boundedSolved = nextSolved.slice(0, 100);
    const boundedCreated = Math.max(0, Math.min(1000, nextCreatedCount));

    const localSnapshot: LocalStudentProgress = {
      displayName: cleanName,
      characterId: nextChar,
      score: boundedScore,
      solvedIds: boundedSolved,
      createdCount: boundedCreated,
    };
    saveLocalProgress(localSnapshot);
    onProgressUpdated?.(localSnapshot);

    if (!user || !profileLoaded) return;
    const profilePath = `studentProfiles/${user.uid}`;
    try {
      await setDoc(
        doc(db, 'studentProfiles', user.uid),
        {
          uid: user.uid,
          displayName: cleanName,
          characterId: nextChar,
          score: boundedScore,
          solvedIds: boundedSolved,
          createdCount: boundedCreated,
          updatedAt: serverTimestamp(),
        },
        {merge: true},
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, profilePath);
    }
  };

  const handleSelectCharacter = async (nextChar: CharacterId) => {
    setCharacterId(nextChar);
    await persistProfileUpdates(
      displayName,
      nextChar,
      score,
      solvedIds,
      createdCount,
    );
  };

  const handleSaveName = async () => {
    const clean = displayName.trim().slice(0, 80) || 'Сурагч';
    setDisplayName(clean);
    await persistProfileUpdates(
      clean,
      characterId,
      score,
      solvedIds,
      createdCount,
    );
  };

  const handleSelectProblem = (problemId: string) => {
    clearBuilderExecution();
    setSelectedProblemId(problemId);
    setChosenOption(null);
    setAnswerFeedback('idle');
    setBuilderWrongReason(null);
  };

  const handleMoveBuilderStep = (stepId: string, dir: -1 | 1) => {
    clearBuilderExecution();
    setBuilderOrderIds((prev) => {
      const idx = prev.indexOf(stepId);
      const target = idx + dir;
      if (idx === -1 || target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
    setAnswerFeedback('idle');
    setBuilderWrongReason(null);
  };

  const handleResetBuilder = () => {
    clearBuilderExecution();
    if (activeProblem?.mode === 'builder' && activeProblem.builderSteps) {
      setBuilderInputVal(activeProblem.builderDefaultInput ?? '');
      setBuilderOrderIds(activeProblem.builderSteps.map((s) => s.id));
    }
    setAnswerFeedback('idle');
    setBuilderWrongReason(null);
  };

  const awardSolvedProblem = async (problem: AlgorithmProblem) => {
    const alreadySolved = solvedIds.includes(problem.id);
    if (!alreadySolved) {
      const nextScore = score + problem.points;
      const nextSolved = [...solvedIds, problem.id].slice(0, 100);
      setScore(nextScore);
      setSolvedIds(nextSolved);
      await persistProfileUpdates(
        displayName,
        characterId,
        nextScore,
        nextSolved,
        createdCount,
      );
    }
  };

  const handleCheckAnswer = async () => {
    if (!activeProblem || chosenOption === null) return;

    if (chosenOption === activeProblem.correctIndex) {
      setAnswerFeedback('correct');
      playSuccessChime(soundEnabled);
      await awardSolvedProblem(activeProblem);
    } else {
      setAnswerFeedback('wrong');
      playErrorBump(soundEnabled);
    }
  };

  const describeBuilderStepTrace = (
    problem: AlgorithmProblem,
    stepIdx: number,
    stepId: string,
    inputStr: string,
  ): string => {
    const step = problem.builderSteps?.find((s) => s.id === stepId);
    if (!step) return `${stepIdx + 1}. Алхам`;
    const cleanInput = inputStr.trim() || '(хоосон)';
    if (step.shape === 'input') {
      return `${stepIdx + 1}. ▱ Оруулах утга = ${cleanInput} (${step.label})`;
    }
    if (step.shape === 'condition') {
      const expectedIn = (problem.builderExpectedInput ?? '').trim();
      const numVal = Number(cleanInput);
      const expNum = Number(expectedIn);
      if (
        expectedIn &&
        !Number.isNaN(numVal) &&
        !Number.isNaN(expNum) &&
        (problem.category === 'branching-complete' ||
          problem.category === 'branching-incomplete')
      ) {
        const condTrue = numVal >= expNum;
        return `${stepIdx + 1}. ◇ Нөхцөл: ${numVal} ≥ ${expNum} → ${condTrue ? 'Тийм (Үнэн)' : 'Үгүй (Худал)'}`;
      }
      return `${stepIdx + 1}. ◇ Нөхцөл шалгалаа: ${step.label}`;
    }
    if (step.shape === 'output') {
      return `${stepIdx + 1}. ▱ Үр дүн хэвлэж байна: ${step.label}`;
    }
    if (step.shape === 'end') {
      return `${stepIdx + 1}. ⬭ Алгоритм дууслаа`;
    }
    return `${stepIdx + 1}. ▭ Гүйцэтгэв: ${step.label}`;
  };

  // Step-by-step animated execution for Builder problems
  useEffect(() => {
    if (
      builderExecState !== 'running' ||
      !activeProblem ||
      activeProblem.mode !== 'builder' ||
      builderExecStepIdx === null
    ) {
      return;
    }

    const totalSteps = builderOrderIds.length;
    if (builderExecStepIdx >= totalSteps) {
      const expectedIn = (activeProblem.builderExpectedInput ?? '').trim();
      const normalizedIn = builderInputVal.trim();
      const numericMatch =
        expectedIn !== '' &&
        normalizedIn !== '' &&
        !Number.isNaN(Number(expectedIn)) &&
        !Number.isNaN(Number(normalizedIn)) &&
        Number(expectedIn) === Number(normalizedIn);
      const inputOk =
        !expectedIn || normalizedIn === expectedIn || numericMatch;

      const expectedOrder = activeProblem.builderCorrectOrder ?? [];
      const firstWrongOrderIdx = expectedOrder.findIndex(
        (id, idx) => builderOrderIds[idx] !== id,
      );
      const orderOk =
        expectedOrder.length === builderOrderIds.length &&
        firstWrongOrderIdx === -1;

      setBuilderExecState('done');
      setBuilderExecStepIdx(null);

      if (inputOk && orderOk) {
        setBuilderFailedStepIdx(null);
        setBuilderWrongReason(null);
        setAnswerFeedback('correct');
        playSuccessChime(soundEnabled);
        void awardSolvedProblem(activeProblem);
      } else {
        setBuilderFailedStepIdx(orderOk ? null : firstWrongOrderIdx);
        const msgs: string[] = [];
        if (!inputOk) {
          msgs.push(
            '1. Оруулах утга бодлогын өгөгдөлтэй таараагүй байна — өгүүлбэрээс шаардлагатай тоон утгыг дахин тооцоолно уу',
          );
        }
        if (!orderOk) {
          const actualStep = activeProblem.builderSteps?.find(
            (s) => s.id === builderOrderIds[firstWrongOrderIdx],
          );
          const expectedStep = activeProblem.builderSteps?.find(
            (s) => s.id === expectedOrder[firstWrongOrderIdx],
          );
          if (actualStep && expectedStep) {
            msgs.push(
              `${firstWrongOrderIdx + 1}-р алхам дээр «${actualStep.label}» орсон байна (энд «${expectedStep.label}» орох ёстой байлаа)`,
            );
          } else {
            msgs.push(
              `${firstWrongOrderIdx + 1}-р алхмаас эхлэн дараалал зөрсөн байна — ↑ / ↓ товчоор засаад дахин гүйцэтгээрэй`,
            );
          }
        }
        setBuilderWrongReason(msgs.join('; ') + '.');
        setAnswerFeedback('wrong');
        playErrorBump(soundEnabled);
      }
      return;
    }

    builderTimerRef.current = window.setTimeout(() => {
      const stepId = builderOrderIds[builderExecStepIdx];
      const trace = describeBuilderStepTrace(
        activeProblem,
        builderExecStepIdx,
        stepId,
        builderInputVal,
      );
      playStepSound(soundEnabled);
      setBuilderTraceLines((prev) => [...prev, trace]);
      setBuilderExecStepIdx((prev) => (prev === null ? null : prev + 1));
    }, 480);

    return () => {
      if (builderTimerRef.current !== null) {
        window.clearTimeout(builderTimerRef.current);
        builderTimerRef.current = null;
      }
    };
  }, [
    builderExecState,
    builderExecStepIdx,
    activeProblem,
    builderOrderIds,
    builderInputVal,
    soundEnabled,
  ]);

  const handleCheckBuilderAnswer = () => {
    if (!activeProblem || activeProblem.mode !== 'builder') return;
    if (builderExecState === 'running') {
      clearBuilderExecution();
      return;
    }
    setAnswerFeedback('idle');
    setBuilderWrongReason(null);
    setBuilderFailedStepIdx(null);
    setBuilderTraceLines([]);
    setBuilderExecStepIdx(0);
    setBuilderExecState('running');
  };

  const handlePublishProblem = async (e: FormEvent) => {
    e.preventDefault();
    setCreateStatusMsg(null);

    if (!user) {
      setCreateStatusMsg(
        'Зохиосон бодлогоо бусад сурагчдад хадгалахын тулд эхлээд Google хаягаар нэвтэрнэ үү.',
      );
      return;
    }

    const cleanTitle = newTitle.trim().slice(0, 120);
    const cleanPrompt = newPrompt.trim().slice(0, 600);
    const cleanOptions = [opt0, opt1, opt2, opt3].map((o) =>
      o.trim().slice(0, 180),
    );
    const cleanExplanation = newExplanation.trim().slice(0, 400);

    if (
      cleanTitle.length < 2 ||
      cleanPrompt.length < 5 ||
      cleanOptions.some((o) => o.length < 1) ||
      cleanExplanation.length < 2
    ) {
      setCreateStatusMsg(
        'Гарчиг, бодлогын өгүүлбэр, 4 хариултын хувилбар болон тайлбарыг бүрэн бөглөнө үү.',
      );
      return;
    }

    setIsPublishing(true);
    const problemId = `prob_${Date.now()}_${user.uid.slice(0, 8)}`;
    const path = `customProblems/${problemId}`;

    try {
      await setDoc(doc(db, 'customProblems', problemId), {
        id: problemId,
        authorUid: user.uid,
        authorName: displayName.trim().slice(0, 80) || 'Сурагч',
        authorCharacterId: characterId,
        category: newCategory,
        title: cleanTitle,
        prompt: cleanPrompt,
        options: cleanOptions,
        correctIndex: newCorrectIdx,
        explanation: cleanExplanation,
        points: 15,
        isPublished: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      const nextCreated = createdCount + 1;
      const nextScore = score + 5;
      setCreatedCount(nextCreated);
      setScore(nextScore);
      await persistProfileUpdates(
        displayName,
        characterId,
        nextScore,
        solvedIds,
        nextCreated,
      );

      setNewTitle('');
      setNewPrompt('');
      setOpt0('');
      setOpt1('');
      setOpt2('');
      setOpt3('');
      setNewCorrectIdx(0);
      setNewExplanation('');
      setCreateStatusMsg(
        'Таны зохиосон бодлого амжилттай нийтлэгдэж, +5 оноо нэмэгдлээ!',
      );
      playSuccessChime(soundEnabled);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    } finally {
      setIsPublishing(false);
    }
  };

  const handleRequestDeleteProblem = (problem: AlgorithmProblem) => {
    setConfirmModal({
      title: 'Өөрийн зохиосон бодлогыг устгах уу?',
      description: `"${problem.title}" бодлогыг бүрмөсөн устгах гэж байна. Буцаах боломжгүй.`,
      confirmLabel: 'Устгах',
      onConfirm: async () => {
        const path = `customProblems/${problem.id}`;
        try {
          await deleteDoc(doc(db, 'customProblems', problem.id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, path);
        }
      },
    });
  };

  const handleGoogleLogin = async () => {
    setIsLoggingIn(true);
    setAuthError(null);
    try {
      const res = await googleSignIn();
      onAuthUpdated(res.user, res.accessToken);
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'Google хаягаар нэвтрэхэд алдаа гарлаа.',
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleGoogleLogout = async () => {
    await logoutGoogle();
    onAuthUpdated(null, null);
  };

  const handleRefreshCourses = async (tokenOverride?: string) => {
    const token = tokenOverride ?? accessToken;
    if (!token) return;
    setClassroomBusy(true);
    setClassroomError(null);
    try {
      const list = await listCourses(token);
      setCourses(list);
      if (list.length > 0 && !selectedCourseId) {
        setSelectedCourseId(list[0].id);
        await loadCourseDetails(token, list[0].id);
      }
    } catch (err) {
      setClassroomError(
        err instanceof Error
          ? err.message
          : 'Google Classroom ангиудыг татахад алдаа гарлаа.',
      );
    } finally {
      setClassroomBusy(false);
    }
  };

  const loadCourseDetails = async (token: string, courseId: string) => {
    if (!courseId) return;
    setClassroomBusy(true);
    setClassroomError(null);
    try {
      const [works, students] = await Promise.all([
        listCourseWork(token, courseId).catch(() => []),
        listCourseStudents(token, courseId).catch(() => []),
      ]);
      setCourseWorkList(works);
      setRoster(students);
      if (works.length > 0) {
        setSelectedWorkId(works[0].id);
        const subs = await listStudentSubmissions(
          token,
          courseId,
          works[0].id,
        ).catch(() => []);
        setSubmissions(subs);
      } else {
        setSelectedWorkId('');
        setSubmissions([]);
      }
    } catch (err) {
      setClassroomError(
        err instanceof Error
          ? err.message
          : 'Ангийн мэдээлэл татахад алдаа гарлаа.',
      );
    } finally {
      setClassroomBusy(false);
    }
  };

  const handleSelectCourse = async (courseId: string) => {
    setSelectedCourseId(courseId);
    if (accessToken) {
      await loadCourseDetails(accessToken, courseId);
    }
  };

  const handleSelectWork = async (workId: string) => {
    setSelectedWorkId(workId);
    if (!accessToken || !selectedCourseId || !workId) return;
    setClassroomBusy(true);
    try {
      const subs = await listStudentSubmissions(
        accessToken,
        selectedCourseId,
        workId,
      ).catch(() => []);
      setSubmissions(subs);
    } finally {
      setClassroomBusy(false);
    }
  };

  const selectedCourse = courses.find((c) => c.id === selectedCourseId);

  const handleSendStudentReport = () => {
    if (!user || !selectedCourse) return;
    setConfirmModal({
      title: 'Гэрээс ажилласан тайлангаа Google Classroom руу илгээх үү?',
      description: `"${selectedCourse.name}" ангийн багшид ${displayName} (${activeCharacter.name} · ${score} оноо, ${solvedIds.length} бодлого) мэдээллийг илгээх гэж байна.`,
      confirmLabel: 'Багшид илгээх',
      onConfirm: async () => {
        setClassroomStatus(null);
        setClassroomError(null);
        const reportId = sanitizeId(`${selectedCourse.id}_${user.uid}`);
        const reportPath = `classroomReports/${reportId}`;
        const reportRef = doc(db, 'classroomReports', reportId);

        try {
          const existingSnap = await getDoc(reportRef);
          const sharedFields = {
            courseId: sanitizeId(selectedCourse.id),
            courseName: selectedCourse.name.slice(0, 140),
            studentName: displayName.trim().slice(0, 80) || 'Сурагч',
            characterId,
            score: Math.max(0, Math.min(100000, score)),
            solvedCount: Math.max(0, Math.min(1000, solvedIds.length)),
            customCreatedCount: Math.max(0, Math.min(1000, createdCount)),
            note: studentNote.trim().slice(0, 300),
            updatedAt: serverTimestamp(),
          };
          if (existingSnap.exists()) {
            await updateDoc(reportRef, sharedFields);
          } else {
            await setDoc(reportRef, {
              id: reportId,
              uid: user.uid,
              ...sharedFields,
              createdAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, reportPath);
        }

        if (accessToken && selectedWorkId) {
          try {
            const mySubs = await listStudentSubmissions(
              accessToken,
              selectedCourse.id,
              selectedWorkId,
              true,
            );
            const openSub = mySubs.find(
              (s) => s.state !== 'TURNED_IN' && s.state !== 'RETURNED',
            );
            if (openSub) {
              await turnInSubmission(
                accessToken,
                selectedCourse.id,
                selectedWorkId,
                openSub.id,
              );
            }
          } catch {
            // Firestore report already saved cleanly even if user has teacher role or already turned in
          }
        }

        setClassroomStatus(
          `Таны тайлан ("${selectedCourse.name}") амжилттай бүртгэгдлээ!`,
        );
        setStudentNote('');
      },
    });
  };

  const handleCreateAssignment = () => {
    if (!accessToken || !selectedCourse) return;
    setConfirmModal({
      title: 'Google Classroom-д шинэ даалгавар үүсгэх үү?',
      description: `"${selectedCourse.name}" ангид "Алгоритмын дасгал: Шугаман, Салаалсан, Давталттай" нэртэй 100 онооны даалгавар нэмэх гэж байна.`,
      confirmLabel: 'Даалгавар үүсгэх',
      onConfirm: async () => {
        setClassroomStatus(null);
        setClassroomError(null);
        const created = await createAlgorithmCourseWork(
          accessToken,
          selectedCourse.id,
          'Алгоритмын дасгал: Шугаман, Салаалсан, Давталттай',
          'Алгоритм Студи апп дээр орж дүрээ сонгон шугаман, гүйцэт болон гүйцэт бус салаалсан, давталттай алгоритмын бодлогуудаа бодоод тайлангаа илгээгээрэй.',
          100,
        );
        await loadCourseDetails(accessToken, selectedCourse.id);
        setSelectedWorkId(created.id);
        setClassroomStatus(
          `"${created.title}" даалгавар Google Classroom-д амжилттай үүслээ.`,
        );
      },
    });
  };

  const handleSyncGradeToClassroom = (
    submission: ClassroomSubmission,
    studentName: string,
    earnedScore: number,
  ) => {
    if (!accessToken || !selectedCourse || !selectedWorkId) return;
    const boundedGrade = Math.min(100, Math.max(0, earnedScore));
    setConfirmModal({
      title: 'Сурагчийн үнэлгээг Google Classroom-д оруулах уу?',
      description: `${studentName} сурагчийн ${boundedGrade} оноог сонгосон Google Classroom даалгаврын дүн болгон хадгална.`,
      confirmLabel: 'Оноо хадгалах',
      onConfirm: async () => {
        setClassroomStatus(null);
        await updateSubmissionGrade(
          accessToken,
          selectedCourse.id,
          selectedWorkId,
          submission.id,
          boundedGrade,
        );
        await handleSelectWork(selectedWorkId);
        setClassroomStatus(
          `${studentName} сурагчийн ${boundedGrade} оноо Google Classroom-д шинэчлэгдлээ.`,
        );
      },
    });
  };

  const handlePostSummaryAnnouncement = () => {
    if (!accessToken || !selectedCourse) return;
    const courseReports = reports.filter(
      (r) => r.courseId === sanitizeId(selectedCourse.id),
    );
    const summaryLines =
      courseReports.length > 0
        ? courseReports
            .map(
              (r) =>
                `• ${r.studentName}: ${r.score} оноо (${r.solvedCount} бодлого)`,
            )
            .join('\n')
        : `• ${displayName}: ${score} оноо (${solvedIds.length} бодлого)`;

    const text = `Алгоритмын дасгалын явцын тайлан:\n${summaryLines}`;

    setConfirmModal({
      title: 'Ангийн урсгалд тайлан нийтлэх үү?',
      description: `"${selectedCourse.name}" ангийн Google Classroom урсгал (Stream) дээр гэрээс ажилласан сурагчдын нэрс, оноог нийтлэнэ.`,
      confirmLabel: 'Нийтлэх',
      onConfirm: async () => {
        setClassroomStatus(null);
        await postCourseAnnouncement(accessToken, selectedCourse.id, text);
        setClassroomStatus(
          'Гэрээс ажилласан сурагчдын тайлан Google Classroom урсгалд нийтлэгдлээ.',
        );
      },
    });
  };

  const runConfirmedAction = async () => {
    if (!confirmModal) return;
    setConfirmBusy(true);
    setClassroomError(null);
    try {
      await confirmModal.onConfirm();
      setConfirmModal(null);
    } catch (err) {
      setClassroomError(
        err instanceof Error ? err.message : 'Үйлдэл гүйцэтгэхэд алдаа гарлаа.',
      );
      setConfirmModal(null);
    } finally {
      setConfirmBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Top Student Profile, Character Selector & Score Strip */}
      <section className="rounded-xl bg-white border border-slate-200 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex items-start sm:items-center gap-4 min-w-0">
          <CharacterAvatar characterId={characterId} size="lg" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
              <span>Миний дүр: {activeCharacter.name}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums font-semibold text-sky-700">
                Үнэлгээ: {score} оноо
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                Нийт ахиц: {totalSolvedAllCount}/{totalTrackableCount} ({studentLevel.percent}%)
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={displayName}
                maxLength={80}
                onChange={(e) => setDisplayName(e.target.value)}
                onBlur={() => void handleSaveName()}
                aria-label="Сурагчийн нэр"
                placeholder="Нэрээ бичнэ үү..."
                className="h-9 px-3 rounded-lg bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white w-44 sm:w-56"
              />
              {user ? (
                <button
                  type="button"
                  onClick={() => void handleGoogleLogout()}
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Гарах ({user.email?.split('@')[0]})
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleGoogleLogin()}
                  disabled={isLoggingIn}
                  className="gsi-material-button inline-flex items-center gap-2.5 h-9 px-3.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                >
                  <svg
                    viewBox="0 0 48 48"
                    className="w-4 h-4 shrink-0"
                    aria-hidden="true"
                  >
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                    />
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                    />
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                    />
                  </svg>
                  <span>
                    {isLoggingIn ? 'Нэвтэрч байна...' : 'Sign in with Google'}
                  </span>
                </button>
              )}
            </div>
            {authError && (
              <p className="mt-1.5 text-xs text-rose-700">{authError}</p>
            )}
          </div>
        </div>

        {/* Character Selector Strip */}
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-slate-500">
            Өөрийн дүрээ сонгох:
          </span>
          <div className="grid grid-cols-2 sm:flex sm:items-center gap-2">
            {CHARACTERS.map((char) => {
              const selected = char.id === characterId;
              return (
                <button
                  key={char.id}
                  type="button"
                  onClick={() => void handleSelectCharacter(char.id)}
                  className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-left transition-colors cursor-pointer min-h-[42px] ${
                    selected
                      ? 'border-sky-600 bg-sky-50 text-slate-900'
                      : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <CharacterAvatar characterId={char.id} size="sm" />
                  <span className="text-xs font-semibold whitespace-nowrap">
                    {char.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Sub-Navigation Tabs inside Practice Hub */}
      <div className="flex items-center gap-1 p-1 bg-slate-200/75 rounded-lg self-start overflow-x-auto max-w-full">
        <button
          type="button"
          onClick={() => setSection('solve')}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            section === 'solve'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <BookOpenCheck className="w-4 h-4 text-sky-600" />
          Бодлого бодох
        </button>
        <button
          type="button"
          onClick={() => setSection('create')}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            section === 'create'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <PlusCircle className="w-4 h-4 text-sky-600" />
          Өөрөө бодлого зохиох
        </button>
        <button
          type="button"
          onClick={() => setSection('progress')}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            section === 'progress'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <BarChart3 className="w-4 h-4 text-sky-600" />
          Миний ахиц
        </button>
        <button
          type="button"
          onClick={() => setSection('classroom')}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            section === 'classroom'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Users className="w-4 h-4 text-sky-600" />
          Google Classroom тайлан
        </button>
      </div>

      {/* SECTION 1: SOLVE PROBLEMS */}
      {section === 'solve' && (
        <div className="flex flex-col gap-5">
          {/* Category Filter Buttons */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ['all', 'Бүгд'],
                ['linear', 'Шугаман'],
                ['branching-complete', 'Салаалсан (Гүйцэт)'],
                ['branching-incomplete', 'Салаалсан (Гүйцэт бус)'],
                ['loop', 'Давталттай'],
                ['olympiad', `УМЗО / Олимпиад (${olympiadCount})`],
                ['custom', `Сурагчдын зохиосон (${customProblems.length})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setFilterTab(key);
                  setChosenOption(null);
                  setAnswerFeedback('idle');
                }}
                className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filterTab === key
                    ? 'bg-sky-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Difficulty Filter Strip (Хөнгөн → Дунд → Хүнд) */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-medium text-slate-500 mr-1">
              Түвшин (хөнгөнөөс хүнд):
            </span>
            {(
              [
                ['all', 'Бүгд'],
                ['easy', 'Хөнгөн'],
                ['medium', 'Дунд'],
                ['hard', 'Хүнд'],
              ] as const
            ).map(([diffKey, diffLabel]) => (
              <button
                key={diffKey}
                type="button"
                onClick={() => {
                  setDifficultyFilter(diffKey);
                  setChosenOption(null);
                  setAnswerFeedback('idle');
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  difficultyFilter === diffKey
                    ? diffKey === 'easy'
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : diffKey === 'medium'
                        ? 'bg-amber-600 border-amber-600 text-white'
                        : diffKey === 'hard'
                          ? 'bg-rose-600 border-rose-600 text-white'
                          : 'bg-slate-800 border-slate-800 text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {diffLabel}
              </button>
            ))}
          </div>

          {/* Two-Column Solver Layout (Mobile stacked, Desktop 5:7 split) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Problem List */}
            <div className="lg:col-span-5 rounded-xl bg-white border border-slate-200 overflow-hidden">
              <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">
                  Бодлогын жагсаалт
                </h2>
                <span className="text-xs text-slate-500 tabular-nums">
                  {filteredProblems.length} бодлого
                </span>
              </div>

              {problemsLoading && filterTab === 'custom' ? (
                <div className="p-6 text-sm text-slate-500 text-center">
                  Сурагчдын бодлогыг ачаалж байна...
                </div>
              ) : filteredProblems.length === 0 ? (
                <div className="p-6 text-sm text-slate-500 text-center flex flex-col gap-3 items-center">
                  <p>
                    {!user && filterTab === 'custom'
                      ? 'Бусад сурагчдын зохиосон бодлогыг харахын тулд Google хаягаар нэвтэрнэ үү.'
                      : 'Одоогоор энэ ангилалд зохиосон бодлого алга байна.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSection('create')}
                    className="px-3 py-2 rounded-lg bg-sky-600 text-white text-xs font-semibold hover:bg-sky-700 cursor-pointer"
                  >
                    Эхний бодлогыг зохиох
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 max-h-[460px] overflow-y-auto">
                  {filteredProblems.map((prob, index) => {
                    const isSelected = activeProblem?.id === prob.id;
                    const isSolved = solvedIds.includes(prob.id);
                    return (
                      <div
                        key={prob.id}
                        className={`flex items-center justify-between gap-2 px-4 py-3 transition-colors ${
                          isSelected ? 'bg-sky-50/80' : 'hover:bg-slate-50'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => handleSelectProblem(prob.id)}
                          className="flex-1 min-w-0 text-left cursor-pointer"
                        >
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 mb-0.5">
                            <span className="font-mono tabular-nums">
                              #{index + 1}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={`px-1.5 py-0.5 rounded border text-[10px] font-semibold leading-none ${
                                DIFFICULTY_BADGE_CLASS[
                                  prob.difficulty ?? 'medium'
                                ]
                              }`}
                            >
                              {DIFFICULTY_LABELS[prob.difficulty ?? 'medium']}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{CATEGORY_LABELS[prob.category]}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums text-sky-700 font-semibold">
                              +{prob.points} оноо
                            </span>
                          </div>
                          <p className="text-sm font-semibold text-slate-900 truncate">
                            {prob.title}
                          </p>
                          {prob.isCustom && (
                            <p className="text-xs text-slate-500 mt-0.5">
                              Зохиосон: {prob.authorName}
                            </p>
                          )}
                        </button>

                        <div className="flex items-center gap-2 shrink-0">
                          {isSolved && (
                            <CheckCircle2
                              className="w-5 h-5 text-emerald-600"
                              aria-label="Зөв бодсон"
                            />
                          )}
                          {prob.isCustom &&
                            user &&
                            prob.authorUid === user.uid && (
                              <button
                                type="button"
                                onClick={() => handleRequestDeleteProblem(prob)}
                                title="Бодлого устгах"
                                aria-label="Бодлого устгах"
                                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Active Problem Solver Card */}
            <div className="lg:col-span-7 rounded-xl bg-white border border-slate-200 p-5 sm:p-6 flex flex-col gap-5">
              {activeProblem ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
                        <span
                          className={`px-2 py-0.5 rounded border text-[11px] font-semibold ${
                            DIFFICULTY_BADGE_CLASS[
                              activeProblem.difficulty ?? 'medium'
                            ]
                          }`}
                        >
                          {
                            DIFFICULTY_LABELS[
                              activeProblem.difficulty ?? 'medium'
                            ]
                          }
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{CATEGORY_LABELS[activeProblem.category]}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums font-semibold text-sky-700">
                          +{activeProblem.points} оноо
                        </span>
                        {solvedIds.includes(activeProblem.id) && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-emerald-700 font-semibold">
                              Бодсон
                            </span>
                          </>
                        )}
                      </div>
                      <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                        {activeProblem.title}
                      </h3>
                    </div>

                    {activeProblem.isCustom && activeProblem.authorCharacterId && (
                      <div className="flex items-center gap-2 text-xs text-slate-600">
                        <CharacterAvatar
                          characterId={activeProblem.authorCharacterId}
                          size="sm"
                        />
                        <span>{activeProblem.authorName}</span>
                      </div>
                    )}
                  </div>

                  <p className="text-sm sm:text-base text-slate-800 leading-relaxed whitespace-pre-wrap">
                    {activeProblem.prompt}
                  </p>

                  {activeProblem.referenceImage && (
                    <details className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                      <summary className="text-xs font-semibold text-sky-700 cursor-pointer select-none">
                        Эх бодлогын хуудас харах (УМЗО-XL · А. Бутархай)
                      </summary>
                      <div className="mt-3 overflow-hidden rounded-lg border border-slate-200 bg-white">
                        <img
                          src={activeProblem.referenceImage}
                          alt={activeProblem.title}
                          className="w-full max-h-[420px] object-contain"
                        />
                      </div>
                    </details>
                  )}

                  {activeProblem.mode === 'builder' && activeProblem.builderSteps ? (
                    <div className="flex flex-col gap-4">
                      {/* Builder Mode Switcher: Блок схем ⇄ Үгэн алгоритм */}
                      <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg max-w-sm">
                        <button
                          type="button"
                          onClick={() => setBuilderModeView('blocks')}
                          className={`inline-flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            builderModeView === 'blocks'
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <Shapes className="w-3.5 h-3.5 text-sky-600" />
                          Блок схем
                        </button>
                        <button
                          type="button"
                          onClick={() => setBuilderModeView('verbal')}
                          className={`inline-flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            builderModeView === 'verbal'
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <ListOrdered className="w-3.5 h-3.5 text-sky-600" />
                          Үгэн алгоритм
                        </button>
                      </div>

                      {/* Step 1: Explicit Input Value Entry */}
                      {activeProblem.builderInputLabel && (
                        <label className="rounded-xl bg-sky-50/70 border border-sky-200 p-3.5 flex flex-col gap-1.5">
                          <span className="text-xs font-semibold text-sky-900">
                            1. ▱ {activeProblem.builderInputLabel}
                          </span>
                          <input
                            type="text"
                            value={builderInputVal}
                            disabled={builderExecState === 'running'}
                            onChange={(e) => {
                              clearBuilderExecution();
                              setBuilderInputVal(e.target.value);
                              setAnswerFeedback('idle');
                              setBuilderWrongReason(null);
                            }}
                            placeholder="Оруулах утгыг бичнэ үү..."
                            className="h-10 px-3 rounded-lg border border-sky-200 bg-white font-mono text-sm font-bold text-slate-900 focus:outline-none focus:border-sky-600 max-w-xs disabled:opacity-60"
                          />
                        </label>
                      )}

                      {/* Step 2: Reorderable Flowchart / Verbal Sequence */}
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-700">
                            2. Алхмуудыг ↑ / ↓ товчоор зөв дараалалд оруулж угсарна уу:
                          </span>
                          <button
                            type="button"
                            onClick={handleResetBuilder}
                            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer whitespace-nowrap"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            Анхны байдал
                          </button>
                        </div>
                        <div className="flex flex-col gap-0.5">
                          {builderOrderIds.map((stepId, idx) => {
                            const step = activeProblem.builderSteps?.find(
                              (s) => s.id === stepId,
                            );
                            if (!step) return null;

                            const isStepExecuting =
                              builderExecState === 'running' &&
                              builderExecStepIdx === idx;
                            const isStepFailed =
                              answerFeedback === 'wrong' &&
                              builderFailedStepIdx === idx;

                            const fgKind: FlowgorithmKind =
                              step.shape === 'start' || step.shape === 'end'
                                ? 'terminator'
                                : step.shape === 'input'
                                  ? 'input'
                                  : step.shape === 'output'
                                    ? 'output'
                                    : step.shape === 'condition'
                                      ? 'condition'
                                      : 'process';

                            const verbalTone = isStepExecuting
                              ? 'bg-sky-600 border-sky-800 text-white shadow-xs'
                              : isStepFailed
                                ? 'bg-rose-50 border-rose-500 text-rose-950'
                                : step.shape === 'condition'
                                  ? 'bg-orange-50 border-orange-300 text-orange-950'
                                  : step.shape === 'input'
                                    ? 'bg-sky-50 border-sky-300 text-sky-950'
                                    : step.shape === 'output'
                                      ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                                      : step.shape === 'start' || step.shape === 'end'
                                        ? 'bg-violet-50 border-violet-300 text-violet-950'
                                        : 'bg-amber-50 border-amber-300 text-amber-950';

                            const isLast = idx === builderOrderIds.length - 1;

                            return (
                              <div key={step.id} className="flex flex-col gap-0.5">
                                <div className="flex items-center gap-2">
                                  <div
                                    className={`flex-1 min-w-0 rounded-lg transition-all ${
                                      isStepFailed && builderModeView === 'blocks'
                                        ? 'ring-2 ring-rose-500 ring-offset-1'
                                        : ''
                                    }`}
                                  >
                                    {builderModeView === 'blocks' ? (
                                      <FlowgorithmBlock
                                        kind={fgKind}
                                        stepNumber={`${idx + 1}.`}
                                        label={step.label}
                                        active={isStepExecuting}
                                      />
                                    ) : (
                                      <div
                                        className={`w-full px-3.5 py-2.5 rounded-lg border-2 text-xs sm:text-sm font-semibold transition-colors ${verbalTone}`}
                                      >
                                        <span className="font-mono text-xs opacity-75 tabular-nums mr-2">
                                          {idx + 1}.
                                        </span>
                                        <span>{step.verbal}</span>
                                      </div>
                                    )}
                                  </div>
                                  <div className="w-[84px] flex items-center justify-end gap-1 shrink-0">
                                    <button
                                      type="button"
                                      disabled={idx === 0 || builderExecState === 'running'}
                                      onClick={() =>
                                        handleMoveBuilderStep(step.id, -1)
                                      }
                                      aria-label="Дээш зөөх"
                                      className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-35 cursor-pointer"
                                    >
                                      <ArrowUp className="w-4 h-4" />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={isLast || builderExecState === 'running'}
                                      onClick={() =>
                                        handleMoveBuilderStep(step.id, 1)
                                      }
                                      aria-label="Доош зөөх"
                                      className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-35 cursor-pointer"
                                    >
                                      <ArrowDown className="w-4 h-4" />
                                    </button>
                                  </div>
                                </div>

                                {builderModeView === 'blocks' && !isLast && (
                                  <div className="flex items-center gap-2">
                                    <div className="flex-1 min-w-0">
                                      <FlowConnector
                                        height={14}
                                        active={isStepExecuting}
                                        tone="sky"
                                      />
                                    </div>
                                    <div className="w-[84px] shrink-0" aria-hidden="true" />
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Live Execution Trace Output */}
                      {builderTraceLines.length > 0 && (
                        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 flex flex-col gap-1.5">
                          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                            <span>Гүйцэтгэлийн мөр (Trace)</span>
                            <span className="font-mono tabular-nums text-sky-700">
                              {builderTraceLines.length} / {builderOrderIds.length}
                            </span>
                          </div>
                          <ul className="flex flex-col gap-1">
                            {builderTraceLines.map((line, i) => (
                              <li
                                key={i}
                                className={`text-xs font-mono px-2.5 py-1 rounded-md ${
                                  i === builderTraceLines.length - 1 &&
                                  builderExecState === 'running'
                                    ? 'bg-sky-100 text-sky-950 font-semibold'
                                    : 'text-slate-700'
                                }`}
                              >
                                {line}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={handleCheckBuilderAnswer}
                            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                              builderExecState === 'running'
                                ? 'bg-slate-800 hover:bg-slate-900'
                                : 'bg-sky-600 hover:bg-sky-700'
                            }`}
                          >
                            {builderExecState === 'running' ? (
                              <>
                                <Pause className="w-4 h-4" />
                                Зогсоох
                              </>
                            ) : (
                              <>
                                <Play className="w-4 h-4" />
                                Гүйцэтгэж шалгах
                              </>
                            )}
                          </button>

                          {answerFeedback === 'wrong' && (
                            <button
                              type="button"
                              onClick={handleResetBuilder}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              Дахин эхлүүлэх
                            </button>
                          )}
                        </div>

                        {answerFeedback === 'correct' && (
                          <button
                            type="button"
                            onClick={() => {
                              const currIdx = filteredProblems.findIndex(
                                (p) => p.id === activeProblem.id,
                              );
                              const nextProb =
                                filteredProblems[
                                  (currIdx + 1) % filteredProblems.length
                                ];
                              if (nextProb) handleSelectProblem(nextProb.id);
                            }}
                            className="px-4 py-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-sm font-semibold text-slate-800 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Дараагийн бодлого →
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <>
                      {/* 4 Choices */}
                      <div className="grid grid-cols-1 gap-2.5">
                        {activeProblem.options.map((optionText, idx) => {
                          const isPicked = chosenOption === idx;
                          const showRight =
                            answerFeedback === 'correct' &&
                            idx === activeProblem.correctIndex;
                          const showWrong =
                            answerFeedback === 'wrong' && isPicked;

                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => {
                                setChosenOption(idx);
                                setAnswerFeedback('idle');
                              }}
                              className={`w-full min-h-[46px] px-4 py-3 rounded-xl border text-left text-sm flex items-start gap-3 transition-colors cursor-pointer ${
                                showRight
                                  ? 'border-emerald-500 bg-emerald-50 text-emerald-950 font-medium'
                                  : showWrong
                                    ? 'border-rose-400 bg-rose-50 text-rose-950'
                                    : isPicked
                                      ? 'border-sky-600 bg-sky-50 text-slate-900 font-medium'
                                      : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-800'
                              }`}
                            >
                              <span className="font-mono font-bold text-xs w-6 h-6 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0 mt-0.5 text-slate-700">
                                {OPTION_LETTERS[idx]}
                              </span>
                              <span className="leading-snug">{optionText}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Check Button & Result */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                        <button
                          type="button"
                          disabled={chosenOption === null}
                          onClick={() => void handleCheckAnswer()}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition-colors disabled:opacity-40 cursor-pointer"
                        >
                          <Award className="w-4 h-4" />
                          Хариуг шалгах
                        </button>

                        {answerFeedback === 'correct' && (
                          <button
                            type="button"
                            onClick={() => {
                              const currIdx = filteredProblems.findIndex(
                                (p) => p.id === activeProblem.id,
                              );
                              const nextProb =
                                filteredProblems[
                                  (currIdx + 1) % filteredProblems.length
                                ];
                              if (nextProb) handleSelectProblem(nextProb.id);
                            }}
                            className="px-4 py-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-sm font-semibold text-slate-800 transition-colors cursor-pointer"
                          >
                            Дараагийн бодлого →
                          </button>
                        )}
                      </div>
                    </>
                  )}

                  {answerFeedback === 'correct' && (
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-950 flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                      <div className="flex flex-col gap-1">
                        <p className="font-semibold">
                          Зөв хариуллаа! {activeCharacter.name} баяр хүргэж байна (+{activeProblem.points} оноо).
                        </p>
                        <p className="text-emerald-900 leading-relaxed">
                          {activeProblem.explanation}
                        </p>
                      </div>
                    </div>
                  )}

                  {answerFeedback === 'wrong' &&
                    (() => {
                      const targetLesson: LessonTopic =
                        activeProblem.category === 'linear'
                          ? 'linear'
                          : activeProblem.category === 'loop'
                            ? 'loop'
                            : 'branching';
                      const lessonLabel =
                        targetLesson === 'linear'
                          ? 'Шугаман алгоритм'
                          : targetLesson === 'branching'
                            ? 'Салаалсан алгоритм'
                            : 'Давталттай алгоритм';
                      const diagnosisText =
                        builderWrongReason ??
                        (chosenOption !== null
                          ? getChoiceMistakeDiagnosis(activeProblem, chosenOption)
                          : 'Бодлогын өгүүлбэр болон алхмыг эхнээс нь дахин нягтлаарай.');

                      return (
                        <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-950 flex items-start gap-3">
                          <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                          <div className="flex flex-col gap-2.5 flex-1 min-w-0">
                            <div>
                              <p className="font-semibold">
                                Хаана алдсан бэ?
                                {chosenOption !== null &&
                                  activeProblem.mode !== 'builder' && (
                                    <span className="font-normal text-rose-800 ml-1.5">
                                      (Та «{OPTION_LETTERS[chosenOption]}» хувилбарыг сонгосон)
                                    </span>
                                  )}
                              </p>
                              <p className="text-rose-900 mt-1 leading-relaxed">
                                {diagnosisText}
                              </p>
                            </div>

                            {onOpenLesson && (
                              <div className="pt-2 border-t border-rose-200/80 flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs text-rose-900 font-medium">
                                  Хэрэв ойлгоход хүндрэлтэй байвал «{lessonLabel}» хичээлийг дэлгэрэнгүй үзээд дахин бодоод үзээрэй.
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onOpenLesson(
                                      targetLesson,
                                      `«${activeProblem.title}» бодлого дээр: ${diagnosisText}`,
                                    )
                                  }
                                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                                >
                                  <BookOpen className="w-3.5 h-3.5" />
                                  {lessonLabel} хичээл үзэх →
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })()}
                </>
              ) : (
                <p className="text-sm text-slate-500">
                  Бодох бодлогоо жагсаалтаас сонгоно уу.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SECTION: MY PROGRESS (МИНИЙ АХИЦ) */}
      {section === 'progress' && (
        <div className="flex flex-col gap-6">
          {/* Overview Level & Score Card */}
          <div className="rounded-xl bg-white border border-slate-200 p-5 sm:p-6 flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <CharacterAvatar characterId={characterId} size="lg" />
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    {displayName} · {activeCharacter.name}
                  </p>
                  <h2 className="text-xl font-bold text-slate-900">
                    {studentLevel.title}
                  </h2>
                  <p className="text-xs text-sky-700 font-medium mt-0.5">
                    {studentLevel.nextMilestoneLabel}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-6 sm:text-right">
                <div>
                  <p className="text-xs text-slate-500">Нийт оноо</p>
                  <p className="text-2xl font-bold font-mono tabular-nums text-sky-700">
                    {score}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Бодсон даалгавар</p>
                  <p className="text-2xl font-bold font-mono tabular-nums text-slate-900">
                    {totalSolvedAllCount} / {totalTrackableCount}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Зохиосон</p>
                  <p className="text-2xl font-bold font-mono tabular-nums text-slate-900">
                    {createdCount}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                <span>Ерөнхий гүйцэтгэлийн хувь</span>
                <span className="font-mono tabular-nums text-sky-700">
                  {studentLevel.percent}%
                </span>
              </div>
              <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-sky-600 transition-all duration-300"
                  style={{width: `${studentLevel.percent}%`}}
                />
              </div>
            </div>
          </div>

          {/* 5 Category Breakdown Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {(
              [
                ['linear', 'Шугаман бодлого'],
                ['branching-complete', 'Салаалсан (Гүйцэт)'],
                ['branching-incomplete', 'Салаалсан (Гүйцэт бус)'],
                ['loop', 'Давталттай бодлого'],
              ] as const
            ).map(([cat, label]) => {
              const items = allProblems.filter((p) => p.category === cat);
              const done = items.filter((p) => solvedIds.includes(p.id)).length;
              const pct =
                items.length > 0 ? Math.round((done / items.length) * 100) : 0;
              return (
                <div
                  key={cat}
                  className="rounded-xl bg-white border border-slate-200 p-4 flex flex-col gap-2.5"
                >
                  <span className="text-xs font-semibold text-slate-700">
                    {label}
                  </span>
                  <div className="flex items-baseline justify-between">
                    <span className="text-lg font-bold font-mono tabular-nums text-slate-900">
                      {done} / {items.length}
                    </span>
                    <span className="text-xs font-mono tabular-nums text-sky-700 font-semibold">
                      {pct}%
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-sky-600"
                      style={{width: `${pct}%`}}
                    />
                  </div>
                </div>
              );
            })}

            <div className="rounded-xl bg-white border border-slate-200 p-4 flex flex-col gap-2.5">
              <span className="text-xs font-semibold text-slate-700">
                Симулятор дадлага
              </span>
              <div className="flex items-baseline justify-between">
                <span className="text-lg font-bold font-mono tabular-nums text-slate-900">
                  {simSolvedCount} / {practiceSimChallenges.length}
                </span>
                <span className="text-xs font-mono tabular-nums text-emerald-700 font-semibold">
                  {Math.round(
                    (simSolvedCount / Math.max(1, practiceSimChallenges.length)) *
                      100,
                  )}
                  %
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-emerald-600"
                  style={{
                    width: `${Math.round(
                      (simSolvedCount /
                        Math.max(1, practiceSimChallenges.length)) *
                        100,
                    )}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Checklist of All Problems to Jump Directly */}
          <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
            <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">
                Бүх бодлогын явцын жагсаалт ({hubSolvedCount}/{allProblems.length})
              </h3>
              <span className="text-xs text-slate-500">
                Бодоогүй бодлого руу шууд орж бодох боломжтой
              </span>
            </div>
            <div className="divide-y divide-slate-100 max-h-[420px] overflow-y-auto">
              {allProblems.map((prob, idx) => {
                const done = solvedIds.includes(prob.id);
                return (
                  <div
                    key={prob.id}
                    className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-slate-50"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {done ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      ) : (
                        <span className="w-5 h-5 rounded-full border-2 border-slate-300 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          #{idx + 1} · {prob.title}
                        </p>
                        <p className="text-xs text-slate-500">
                          {DIFFICULTY_LABELS[prob.difficulty ?? 'medium']}
                          {' · '}
                          {CATEGORY_LABELS[prob.category]}
                          {prob.mode === 'builder' ? ' · Өөрөө угсрах' : ''}
                          {' · '}+{prob.points} оноо
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setFilterTab('all');
                        setDifficultyFilter('all');
                        handleSelectProblem(prob.id);
                        setSection('solve');
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                        done
                          ? 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                          : 'bg-sky-600 hover:bg-sky-700 text-white'
                      }`}
                    >
                      {done ? 'Дахин харах' : 'Бодох →'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: CREATE STUDENT PROBLEM */}
      {section === 'create' && (
        <form
          onSubmit={(e) => void handlePublishProblem(e)}
          className="rounded-xl bg-white border border-slate-200 p-5 sm:p-6 max-w-3xl flex flex-col gap-4"
        >
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Өөрийн алгоритм бодлого зохиох / оруулах
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Шугаман, салаалсан, давталттай эсвэл УМЗО олимпиадын загвараар бодлого оруулбал бусад сурагчид бодож үзнэ (+5 оноо).
            </p>
          </div>

          <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-600 mr-1">
              Бэлэн загвараар оруулах:
            </span>
            <button
              type="button"
              onClick={() => {
                setNewCategory('linear');
                setNewTitle('Хөнгөн: Хоёр тооны нийлбэр ба ялгавар');
                setNewPrompt(
                  'Тэмүүжинд 3 эерэг бүхэл тоо 4, 9, 2 өгөгджээ.\nОролт: 4 9 2\nГаралт: Хамгийн их ба хамгийн бага тооны нийлбэр хэд вэ?',
                );
                setOpt0('13');
                setOpt1('11');
                setOpt2('6');
                setOpt3('15');
                setNewCorrectIdx(1);
                setNewExplanation(
                  'Хамгийн их тоо 9, хамгийн бага тоо 2 тул нийлбэр 9 + 2 = 11 болно.',
                );
                setCreateStatusMsg(null);
              }}
              className="px-2.5 py-1.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold hover:bg-emerald-100 cursor-pointer"
            >
              Хөнгөн загвар
            </button>
            <button
              type="button"
              onClick={() => {
                setNewCategory('branching-complete');
                setNewTitle('Дунд: Бутархай харьцуулах');
                setNewPrompt(
                  'Анар хоёр бутархай a/b ба c/d бичив.\nОролт: 2 5 3 7 (буюу 2/5 ба 3/7)\nГаралт: Аль бутархай их вэ?',
                );
                setOpt0('2/5 их');
                setOpt1('Тэнцүү');
                setOpt2('3/7 их');
                setOpt3('Тодорхойлох боломжгүй');
                setNewCorrectIdx(2);
                setNewExplanation(
                  'Ижил хуваарьт оруулбал 2/5 = 14/35, 3/7 = 15/35 тул 3/7 их байна.',
                );
                setCreateStatusMsg(null);
              }}
              className="px-2.5 py-1.5 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold hover:bg-amber-100 cursor-pointer"
            >
              Дунд загвар
            </button>
            <button
              type="button"
              onClick={() => {
                setNewCategory('loop');
                setNewTitle('Хүнд: Нийлбэрийг хамгийн бага болгох');
                setNewPrompt(
                  'Өгөгдсөн 4 тоо 2, 4, 6, 8-ийг a/b + c/d хэлбэрт оруулж хамгийн бага утгыг ол.\nОролт: 2 4 6 8\nГаралт: Хамгийн бага бутархай нийлбэр хэд гарах вэ?',
                );
                setOpt0('2/6 + 4/8 = 5/6');
                setOpt1('2/8 + 4/6 = 11/12');
                setOpt2('6/2 + 8/4 = 5');
                setOpt3('2/4 + 6/8 = 5/4');
                setNewCorrectIdx(0);
                setNewExplanation(
                  'Өсөхөөр s₁/s₃ + s₂/s₄ байрлуулбал 2/6 + 4/8 = 1/3 + 1/2 = 5/6 хамгийн бага утга болно.',
                );
                setCreateStatusMsg(null);
              }}
              className="px-2.5 py-1.5 rounded-md bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold hover:bg-rose-100 cursor-pointer"
            >
              Хүнд загвар
            </button>
          </div>

          {!user && (
            <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs sm:text-sm text-amber-900">
              Бодлогоо бусад сурагчдад харагдахаар нийтлэхийн тулд дээд хэсгээс Google хаягаар нэвтэрнэ үү.
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5 text-xs font-semibold text-slate-700">
              Алгоритмын ангилал
              <select
                value={newCategory}
                onChange={(e) =>
                  setNewCategory(e.target.value as ProblemCategory)
                }
                className="h-10 px-3 rounded-lg bg-slate-50 border border-slate-200 text-sm font-medium text-slate-900"
              >
                <option value="linear">Шугаман алгоритм</option>
                <option value="branching-complete">
                  Салаалсан алгоритм (Гүйцэт)
                </option>
                <option value="branching-incomplete">
                  Салаалсан алгоритм (Гүйцэт бус)
                </option>
                <option value="loop">Давталттай алгоритм</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5 text-xs font-semibold text-slate-700">
              Бодлогын гарчиг
              <input
                type="text"
                maxLength={120}
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Жишээ: Роботын цэцэрлэгийн зам"
                className="h-10 px-3 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-900"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1.5 text-xs font-semibold text-slate-700">
            Бодлогын өгүүлбэр / санаа
            <textarea
              rows={3}
              maxLength={600}
              value={newPrompt}
              onChange={(e) => setNewPrompt(e.target.value)}
              placeholder="Жишээ: Робот (2, 1) нүднээс хойд зүг (дээш) харж зогсоод урагш 2 алхам явж, баруун тийш 90° эргэн 1 алхвал аль нүдэнд очих вэ?"
              className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-900"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              {label: 'А сонголт', val: opt0, set: setOpt0},
              {label: 'Б сонголт', val: opt1, set: setOpt1},
              {label: 'В сонголт', val: opt2, set: setOpt2},
              {label: 'Г сонголт', val: opt3, set: setOpt3},
            ].map((item, idx) => (
              <label
                key={item.label}
                className="flex flex-col gap-1 text-xs font-semibold text-slate-700"
              >
                {item.label}
                <input
                  type="text"
                  maxLength={180}
                  value={item.val}
                  onChange={(e) => item.set(e.target.value)}
                  placeholder={`${OPTION_LETTERS[idx]} хувилбар...`}
                  className="h-10 px-3 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-900"
                />
              </label>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5 text-xs font-semibold text-slate-700">
              Зөв хариулт аль нь вэ?
              <select
                value={newCorrectIdx}
                onChange={(e) => setNewCorrectIdx(Number(e.target.value))}
                className="h-10 px-3 rounded-lg bg-slate-50 border border-slate-200 text-sm font-medium text-slate-900"
              >
                <option value={0}>А сонголт зөв</option>
                <option value={1}>Б сонголт зөв</option>
                <option value={2}>В сонголт зөв</option>
                <option value={3}>Г сонголт зөв</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5 text-xs font-semibold text-slate-700">
              Бодолтын товч тайлбар
              <input
                type="text"
                maxLength={400}
                value={newExplanation}
                onChange={(e) => setNewExplanation(e.target.value)}
                placeholder="Яагаад энэ хариу зөв болохыг бичнэ үү..."
                className="h-10 px-3 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-900"
              />
            </label>
          </div>

          {createStatusMsg && (
            <p className="text-sm font-medium text-sky-800 bg-sky-50 border border-sky-200 rounded-lg px-3 py-2">
              {createStatusMsg}
            </p>
          )}

          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={isPublishing}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition-colors disabled:opacity-40 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              {isPublishing ? 'Нийтэлж байна...' : 'Бусад хүүхдүүдэд нийтлэх'}
            </button>
          </div>
        </form>
      )}

      {/* SECTION 3: GOOGLE CLASSROOM SYNC & HOME STUDY TRACKING */}
      {section === 'classroom' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Student Home Report & Course Picker */}
          <div className="lg:col-span-6 rounded-xl bg-white border border-slate-200 p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900">
                Гэрээс ажилласан тайлан илгээх
              </h2>
              {accessToken && (
                <button
                  type="button"
                  onClick={() => void handleRefreshCourses()}
                  disabled={classroomBusy}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Шинэчлэх
                </button>
              )}
            </div>

            {!user || !accessToken ? (
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 flex flex-col gap-3">
                <p className="text-sm text-slate-700 leading-relaxed">
                  Google Classroom ангиа сонгож гэрээс ажилласан оноо, нэрээ багшид илгээх эсвэл багш сурагчдын оролцоог харахын тулд Google хаягаар нэвтэрнэ үү.
                </p>
                <button
                  type="button"
                  onClick={() => void handleGoogleLogin()}
                  disabled={isLoggingIn}
                  className="self-start inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  {isLoggingIn
                    ? 'Холбож байна...'
                    : 'Google Classroom-той холбогдох'}
                </button>
              </div>
            ) : (
              <>
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-slate-700">
                  Google Classroom анги сонгох
                  <select
                    value={selectedCourseId}
                    onChange={(e) => void handleSelectCourse(e.target.value)}
                    className="h-10 px-3 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-900"
                  >
                    {courses.length === 0 ? (
                      <option value="">Идэвхтэй анги олдсонгүй</option>
                    ) : (
                      courses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                          {c.section ? ` (${c.section})` : ''}
                        </option>
                      ))
                    )}
                  </select>
                </label>

                {courseWorkList.length > 0 && (
                  <label className="flex flex-col gap-1.5 text-xs font-semibold text-slate-700">
                    Холбох даалгавар (CourseWork)
                    <select
                      value={selectedWorkId}
                      onChange={(e) => void handleSelectWork(e.target.value)}
                      className="h-10 px-3 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-900"
                    >
                      {courseWorkList.map((w) => (
                        <option key={w.id} value={w.id}>
                          {w.title}
                        </option>
                      ))}
                    </select>
                  </label>
                )}

                <label className="flex flex-col gap-1.5 text-xs font-semibold text-slate-700">
                  Багшид үлдээх тайлбар (заавал биш)
                  <input
                    type="text"
                    maxLength={300}
                    value={studentNote}
                    onChange={(e) => setStudentNote(e.target.value)}
                    placeholder="Жишээ: Гэрийн даалгаврын бодлогоо бүгдийг нь бодлоо."
                    className="h-10 px-3 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-900"
                  />
                </label>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    disabled={!selectedCourse || classroomBusy}
                    onClick={handleSendStudentReport}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition-colors disabled:opacity-40 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    Багшид тайлан илгээх
                  </button>

                  <button
                    type="button"
                    disabled={!selectedCourse || classroomBusy}
                    onClick={handleCreateAssignment}
                    className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs sm:text-sm font-semibold transition-colors disabled:opacity-40 cursor-pointer"
                  >
                    <FolderPlus className="w-4 h-4 text-sky-600" />
                    Багш: Даалгавар нэмэх
                  </button>
                </div>
              </>
            )}

            {classroomStatus && (
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs sm:text-sm text-emerald-900 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{classroomStatus}</span>
              </div>
            )}

            {classroomError && (
              <div className="rounded-lg bg-rose-50 border border-rose-200 p-3 text-xs sm:text-sm text-rose-900 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{classroomError}</span>
              </div>
            )}
          </div>

          {/* Right: Teacher / Student Activity & Google Classroom Roster */}
          <div className="lg:col-span-6 rounded-xl bg-white border border-slate-200 p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Ажилласан сурагчдын мэдээлэл
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Гэрээс орж ажилласан сурагчдын нэр, дүр, үнэлгээ ба Google Classroom жагсаалт
                </p>
              </div>
              {accessToken && selectedCourse && (
                <button
                  type="button"
                  disabled={classroomBusy}
                  onClick={handlePostSummaryAnnouncement}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 transition-colors cursor-pointer"
                >
                  Урсгалд тайлан нийтлэх
                </button>
              )}
            </div>

            {/* Firestore Submitted Home Reports */}
            <div className="flex flex-col gap-2">
              <h3 className="text-xs font-semibold text-slate-500">
                Аппаас илгээсэн тайлангууд ({reports.length})
              </h3>
              {reports.length === 0 ? (
                <p className="text-sm text-slate-500 py-2">
                  Одоогоор бүртгэгдсэн тайлан алга байна.
                </p>
              ) : (
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
                  {reports.map((rep) => (
                    <div
                      key={rep.id}
                      className="px-3.5 py-2.5 flex items-center justify-between gap-3 bg-white"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <CharacterAvatar
                          characterId={rep.characterId}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 truncate">
                            {rep.studentName}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            {rep.courseName} · {rep.solvedCount} бодлого
                          </p>
                        </div>
                      </div>
                      <span className="font-mono tabular-nums text-sm font-bold text-sky-700 shrink-0">
                        {rep.score} оноо
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Google Classroom Roster & Grade Sync */}
            {roster.length > 0 && (
              <div className="flex flex-col gap-2 pt-2 border-t border-slate-100">
                <h3 className="text-xs font-semibold text-slate-500">
                  Google Classroom ангийн сурагчид ({roster.length})
                </h3>
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden max-h-60 overflow-y-auto">
                  {roster.map((st) => {
                    const name =
                      st.profile?.name?.fullName || 'Google Classroom сурагч';
                    const sub = submissions.find((s) => s.userId === st.userId);
                    const matchedReport = reports.find(
                      (r) =>
                        r.studentName.toLowerCase() === name.toLowerCase(),
                    );
                    return (
                      <div
                        key={st.userId}
                        className="px-3.5 py-2.5 flex items-center justify-between gap-2 bg-white"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900 truncate">
                            {name}
                          </p>
                          <p className="text-xs text-slate-500">
                            Төлөв: {sub?.state ?? 'Хүлээгдэж байна'}
                            {typeof sub?.assignedGrade === 'number'
                              ? ` · Дүн: ${sub.assignedGrade}`
                              : ''}
                          </p>
                        </div>
                        {sub && matchedReport && (
                          <button
                            type="button"
                            onClick={() =>
                              handleSyncGradeToClassroom(
                                sub,
                                name,
                                matchedReport.score,
                              )
                            }
                            className="px-2.5 py-1.5 rounded-md bg-sky-50 hover:bg-sky-100 text-sky-700 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            {matchedReport.score} оноо оруулах
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Confirmation Modal for Mutating / Destructive Operations */}
      {confirmModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="max-w-md w-full rounded-2xl bg-white border border-slate-200 p-6 shadow-xl flex flex-col gap-4">
            <h3
              id="confirm-dialog-title"
              className="text-base font-bold text-slate-900"
            >
              {confirmModal.title}
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              {confirmModal.description}
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={confirmBusy}
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Цуцлах
              </button>
              <button
                type="button"
                disabled={confirmBusy}
                onClick={() => void runConfirmedAction()}
                className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
              >
                {confirmBusy ? 'Гүйцэтгэж байна...' : confirmModal.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
