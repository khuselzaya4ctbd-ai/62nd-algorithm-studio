import {useEffect, useMemo, useRef, useState} from 'react';
import {
  Play,
  Pause,
  Image as ImageIcon,
  Grid3X3,
  GitBranch,
  Repeat,
  Video,
  ClipboardCheck,
} from 'lucide-react';
import {LivingImageStage} from './components/LivingImageStage';
import {
  GRID_COLS,
  GRID_ROWS,
  SimulatorStage,
  type TrailCell,
} from './components/SimulatorStage';
import {FlowchartDeck} from './components/FlowchartDeck';
import {BranchingLivingStage} from './components/BranchingLivingStage';
import {BranchingSimulatorStage} from './components/BranchingSimulatorStage';
import {BranchingDeck} from './components/BranchingDeck';
import {LoopLivingStage} from './components/LoopLivingStage';
import {LoopSimulatorStage} from './components/LoopSimulatorStage';
import {LoopDeck} from './components/LoopDeck';
import {VideoLessonStage} from './components/VideoLessonStage';
import type {User} from 'firebase/auth';
import {doc, getDoc, serverTimestamp, setDoc, updateDoc} from 'firebase/firestore';
import {PracticeDeck, type PracticeResultStatus} from './components/PracticeDeck';
import {PracticeHub} from './components/PracticeHub';
import {TutorChatWidget} from './components/TutorChatWidget';
import {DetailedLessonGuide} from './components/DetailedLessonGuide';
import {db, initAuth} from './lib/firebase';
import {
  BRANCHING_PRACTICE_CHALLENGES,
  BRANCHING_SCENARIOS,
  BRANCHING_TIMELINE,
  DIRECTION_LABELS,
  LESSON_COMMANDS,
  LESSON_TIMELINE,
  LINEAR_PRACTICE_CHALLENGES,
  LOOP_PRACTICE_CHALLENGES,
  LOOP_SCENARIOS,
  VIDEO_SEGMENTS,
  buildLoopFrames,
  type AlgorithmBlock,
  type AssembledFlowBlock,
  type BranchingForm,
  type BranchingScenario,
  type CommandType,
  type Direction,
  type FlowBlockKind,
  type LessonTopic,
  type LoopNodeId,
  type LoopScenario,
  type RobotPosition,
  type StageMode,
  type VideoCue,
} from './types/algorithm';
import {
  loadLocalProgress,
  saveLocalProgress,
  type LocalStudentProgress,
} from './utils/progressStorage';
import {
  playErrorBump,
  playStepSound,
  playSuccessChime,
  playTurnSound,
} from './utils/sound';

const DEFAULT_START: RobotPosition = {col: 2, row: 3, dir: 'N'};
const DEFAULT_GOAL = {col: 3, row: 0};

const TURN_RIGHT_MAP: Record<Direction, Direction> = {
  N: 'E',
  E: 'S',
  S: 'W',
  W: 'N',
};

const TURN_LEFT_MAP: Record<Direction, Direction> = {
  N: 'W',
  W: 'S',
  S: 'E',
  E: 'N',
};

const DIR_DELTA: Record<Direction, {dc: number; dr: number}> = {
  N: {dc: 0, dr: -1},
  E: {dc: 1, dr: 0},
  S: {dc: 0, dr: 1},
  W: {dc: -1, dr: 0},
};

function createBlock(type: CommandType, uid: string): AlgorithmBlock {
  switch (type) {
    case 'FORWARD_3':
      return {
        id: uid,
        type,
        label: 'Урагш 3 алхам',
        shortLabel: 'Урагш 3',
        description: 'Өөрийн харсан зүг рүү 3 нүд урагшилна.',
        colorScheme: 'blue',
      };
    case 'FORWARD_1':
      return {
        id: uid,
        type,
        label: 'Урагш 1 алхам',
        shortLabel: 'Урагш 1',
        description: 'Өөрийн харсан зүг рүү 1 нүд урагшилна.',
        colorScheme: 'blue',
      };
    case 'TURN_RIGHT':
      return {
        id: uid,
        type,
        label: 'Баруун тийш эргэ',
        shortLabel: 'Баруун 90°',
        description: 'Байран дээрээ 90 градус баруун тийш эргэнэ.',
        colorScheme: 'purple',
      };
    case 'TURN_LEFT':
      return {
        id: uid,
        type,
        label: 'Зүүн тийш эргэ',
        shortLabel: 'Зүүн 90°',
        description: 'Байран дээрээ 90 градус зүүн тийш эргэнэ.',
        colorScheme: 'teal',
      };
  }
}

interface AtomicFrame {
  phaseIndex: number;
  robot: RobotPosition;
  trail: TrailCell[];
  isMoving: boolean;
  isTurning: boolean;
  boundaryError: boolean;
}

function buildSimulationFrames(
  commands: AlgorithmBlock[],
  start: RobotPosition,
): AtomicFrame[] {
  const frames: AtomicFrame[] = [];
  let current: RobotPosition = {...start};
  let trail: TrailCell[] = [{...start}];

  frames.push({
    phaseIndex: 0,
    robot: {...current},
    trail: [...trail],
    isMoving: false,
    isTurning: false,
    boundaryError: false,
  });

  let hitBoundary = false;

  commands.forEach((cmd, idx) => {
    const phaseIndex = idx + 1;
    if (hitBoundary) {
      frames.push({
        phaseIndex,
        robot: {...current},
        trail: [...trail],
        isMoving: false,
        isTurning: false,
        boundaryError: true,
      });
      return;
    }

    if (cmd.type === 'TURN_RIGHT' || cmd.type === 'TURN_LEFT') {
      current = {
        ...current,
        dir:
          cmd.type === 'TURN_RIGHT'
            ? TURN_RIGHT_MAP[current.dir]
            : TURN_LEFT_MAP[current.dir],
      };
      frames.push({
        phaseIndex,
        robot: {...current},
        trail: [...trail],
        isMoving: false,
        isTurning: true,
        boundaryError: false,
      });
    } else {
      const steps = cmd.type === 'FORWARD_3' ? 3 : 1;
      for (let s = 0; s < steps; s++) {
        const delta = DIR_DELTA[current.dir];
        const nextCol = current.col + delta.dc;
        const nextRow = current.row + delta.dr;
        if (
          nextCol < 0 ||
          nextCol >= GRID_COLS ||
          nextRow < 0 ||
          nextRow >= GRID_ROWS
        ) {
          hitBoundary = true;
          frames.push({
            phaseIndex,
            robot: {...current},
            trail: [...trail],
            isMoving: false,
            isTurning: false,
            boundaryError: true,
          });
          break;
        }
        current = {
          col: nextCol,
          row: nextRow,
          dir: current.dir,
        };
        trail = [...trail, {...current}];
        frames.push({
          phaseIndex,
          robot: {...current},
          trail: [...trail],
          isMoving: true,
          isTurning: false,
          boundaryError: false,
        });
      }
    }
  });

  frames.push({
    phaseIndex: commands.length + 1,
    robot: {...current},
    trail: [...trail],
    isMoving: false,
    isTurning: false,
    boundaryError: hitBoundary,
  });

  return frames;
}

function validateAssembledOrder(
  blocks: AssembledFlowBlock[],
  requiredBlocks: FlowBlockKind[],
  topic: LessonTopic,
  branchingForm?: BranchingForm,
): string | null {
  for (const req of requiredBlocks) {
    if (!blocks.some((b) => b.kind === req)) {
      if (req === 'input') return '«▱ Оруулах» блокийг нэмнэ үү';
      if (req === 'condition') return '«◇ Нөхцөл шалгах» блокийг нэмнэ үү';
      if (req === 'branch-true') return '«Тийм» салааны үйлдлийг нэмнэ үү';
      if (req === 'branch-false') return '«Үгүй» салааны үйлдлийг нэмнэ үү';
      if (req === 'action') return 'давтах үйлдлийн блокийг нэмнэ үү';
      if (req === 'loop-back') return '«↺ Буцаж жиших» блокийг нэмнэ үү';
    }
  }

  const inputIdx = blocks.findIndex((b) => b.kind === 'input');
  const condIdx = blocks.findIndex((b) => b.kind === 'condition');
  const firstActionIdx = blocks.findIndex((b) => b.kind === 'action');
  const trueIdx = blocks.findIndex((b) => b.kind === 'branch-true');
  const falseIdx = blocks.findIndex((b) => b.kind === 'branch-false');
  const loopBackIdx = blocks.findIndex((b) => b.kind === 'loop-back');
  const outputIdx = blocks.findIndex((b) => b.kind === 'output');

  if (topic === 'branching') {
    if (branchingForm === 'incomplete' && falseIdx !== -1) {
      return '«Гүйцэт бус» салаалалтад «Үгүй» салааны үйлдэл ордоггүй тул хасна уу';
    }
    if (inputIdx !== -1 && condIdx !== -1 && inputIdx > condIdx) {
      return '«▱ Оруулах» блок нь нөхцөл шалгахаас өмнө орсон байх ёстой';
    }
    if (
      condIdx !== -1 &&
      ((trueIdx !== -1 && trueIdx < condIdx) ||
        (falseIdx !== -1 && falseIdx < condIdx))
    ) {
      return 'салааны үйлдлүүд нь «◇ Нөхцөл» блокийн дараа орсон байх ёстой';
    }
    const maxBranchIdx = Math.max(condIdx, trueIdx, falseIdx);
    if (outputIdx !== -1 && maxBranchIdx !== -1 && outputIdx < maxBranchIdx) {
      return '«▱ Хэвлэх (Үр дүн)» блок нь салааны үйлдлүүдийн дараа орсон байх ёстой';
    }
  }

  if (topic === 'loop') {
    if (inputIdx !== -1 && condIdx !== -1 && inputIdx > condIdx) {
      return '«▱ Оруулах» блок нь жиших нөхцөлөөс өмнө орсон байх ёстой';
    }
    if (condIdx !== -1 && firstActionIdx !== -1 && firstActionIdx < condIdx) {
      return 'давтах үйлдэл нь жиших нөхцөлийн дараа орсон байх ёстой';
    }
    if (firstActionIdx !== -1 && loopBackIdx !== -1 && loopBackIdx < firstActionIdx) {
      return '«↺ Буцаж жиших» блок нь үйлдлийн дараа орсон байх ёстой';
    }
    const maxLoopIdx = Math.max(condIdx, firstActionIdx, loopBackIdx);
    if (outputIdx !== -1 && maxLoopIdx !== -1 && outputIdx < maxLoopIdx) {
      return '«▱ Хэвлэх (Үр дүн)» блок нь давталт дуусахад хамгийн сүүлд орсон байх ёстой';
    }
  }

  return null;
}

export default function App() {
  const [activeArea, setActiveArea] = useState<'lesson' | 'practice'>('lesson');
  const [lesson, setLesson] = useState<LessonTopic>('linear');
  const [stageMode, setStageMode] = useState<StageMode>('video');
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [loop, setLoop] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);

  useEffect(() => {
    const unsub = initAuth((nextUser, nextToken) => {
      setUser(nextUser);
      setAccessToken((prevToken) => nextToken ?? (nextUser ? prevToken : null));
    });
    return () => unsub();
  }, []);

  // Video external play/pause control signal
  const [videoPlaySignal, setVideoPlaySignal] = useState<{
    action: 'play' | 'pause' | 'restart';
    seq: number;
  }>({action: 'pause', seq: 0});

  // Lesson 1: Linear Algorithm state
  const [livingPhase, setLivingPhase] = useState(0);
  const [customMode, setCustomMode] = useState(false);
  const [commands, setCommands] = useState<AlgorithmBlock[]>(LESSON_COMMANDS);
  const [simStartPos, setSimStartPos] = useState<RobotPosition>(DEFAULT_START);
  const [goal, setGoal] = useState(DEFAULT_GOAL);
  const [simFrameIdx, setSimFrameIdx] = useState(0);

  // Lesson 2: Branching Algorithm state
  const [branchPhase, setBranchPhase] = useState(0);
  const [score, setScore] = useState(85);
  const [boolCondition, setBoolCondition] = useState(true);
  const [scenarioId, setScenarioId] = useState<BranchingScenario['id']>('exam');
  const [branchingForm, setBranchingForm] = useState<BranchingForm>('complete');

  // Lesson 3: Loop Algorithm state
  const [loopFrameIdx, setLoopFrameIdx] = useState(0);
  const [loopTargetCount, setLoopTargetCount] = useState(3);
  const [loopScenarioId, setLoopScenarioId] = useState<LoopScenario['id']>('tea-count');

  // Unified local + Firestore student progress
  const [studentProgress, setStudentProgress] = useState<LocalStudentProgress>(
    () => loadLocalProgress(),
  );

  // Practice Challenges state (Дадлага бодлого & Өөрөө угсрах)
  const [practiceIdxByLesson, setPracticeIdxByLesson] = useState<Record<LessonTopic, number>>({
    linear: 0,
    branching: 0,
    loop: 0,
  });
  const [practiceLinearStart, setPracticeLinearStart] = useState<RobotPosition>(
    LINEAR_PRACTICE_CHALLENGES[0].start,
  );
  const [assembledByLesson, setAssembledByLesson] = useState<
    Record<LessonTopic, AssembledFlowBlock[]>
  >({
    linear: [],
    branching: [],
    loop: [],
  });
  const [replayCounts, setReplayCounts] = useState<Record<string, number>>({});
  const [practiceResult, setPracticeResult] = useState<{
    status: PracticeResultStatus;
    message: string | null;
  }>({status: 'idle', message: null});
  const [mistakeLessonHint, setMistakeLessonHint] = useState<{
    lesson: LessonTopic;
    reason: string;
    from: 'hub' | 'deck';
  } | null>(null);

  const conceptRef = useRef<HTMLDivElement | null>(null);

  const solvedChallenges = useMemo(() => {
    const map: Record<string, boolean> = {};
    studentProgress.solvedIds.forEach((id) => {
      if (id.startsWith('prac_')) {
        map[id.slice(5)] = true;
      }
    });
    return map;
  }, [studentProgress.solvedIds]);

  const allPracticeChallengesCount =
    LINEAR_PRACTICE_CHALLENGES.length +
    BRANCHING_PRACTICE_CHALLENGES.length +
    LOOP_PRACTICE_CHALLENGES.length;

  const totalPracticeSolvedCount = useMemo(() => {
    const allIds = [
      ...LINEAR_PRACTICE_CHALLENGES.map((c) => c.id),
      ...BRANCHING_PRACTICE_CHALLENGES.map((c) => c.id),
      ...LOOP_PRACTICE_CHALLENGES.map((c) => c.id),
    ];
    return allIds.filter((id) => Boolean(solvedChallenges[id])).length;
  }, [solvedChallenges]);

  const recordPracticeSolve = (challengeId: string) => {
    const pracId = `prac_${challengeId}`;
    setStudentProgress((prev) => {
      if (prev.solvedIds.includes(pracId)) return prev;
      const next: LocalStudentProgress = {
        ...prev,
        solvedIds: [...prev.solvedIds, pracId].slice(0, 100),
        score: Math.min(100000, prev.score + 10),
      };
      saveLocalProgress(next);

      if (user && user.emailVerified) {
        const ref = doc(db, 'studentProfiles', user.uid);
        void (async () => {
          try {
            const snap = await getDoc(ref);
            if (snap.exists()) {
              const data = snap.data() as Partial<LocalStudentProgress>;
              const serverSolved = Array.isArray(data.solvedIds)
                ? data.solvedIds
                : [];
              if (!serverSolved.includes(pracId)) {
                const mergedSolved = Array.from(
                  new Set([...serverSolved, pracId]),
                ).slice(0, 100);
                const mergedScore = Math.min(
                  100000,
                  Math.max(typeof data.score === 'number' ? data.score : 0, next.score),
                );
                await updateDoc(ref, {
                  solvedIds: mergedSolved,
                  score: mergedScore,
                  updatedAt: serverTimestamp(),
                });
              }
            } else {
              await setDoc(ref, {
                uid: user.uid,
                displayName: (
                  next.displayName ||
                  user.displayName ||
                  'Сурагч'
                ).slice(0, 80),
                characterId: next.characterId || 'robot-ai',
                score: next.score,
                solvedIds: next.solvedIds,
                createdCount: next.createdCount,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              });
            }
          } catch {
            // Local progress is already safely persisted
          }
        })();
      }
      return next;
    });
  };

  const activeLinearChallenge =
    LINEAR_PRACTICE_CHALLENGES[
      Math.min(practiceIdxByLesson.linear, LINEAR_PRACTICE_CHALLENGES.length - 1)
    ];
  const activeBranchChallenge =
    BRANCHING_PRACTICE_CHALLENGES[
      Math.min(practiceIdxByLesson.branching, BRANCHING_PRACTICE_CHALLENGES.length - 1)
    ];
  const activeLoopChallenge =
    LOOP_PRACTICE_CHALLENGES[
      Math.min(practiceIdxByLesson.loop, LOOP_PRACTICE_CHALLENGES.length - 1)
    ];

  const activeChallengeId =
    lesson === 'linear'
      ? activeLinearChallenge.id
      : lesson === 'branching'
        ? activeBranchChallenge.id
        : activeLoopChallenge.id;

  const activeScenario = useMemo(
    () =>
      BRANCHING_SCENARIOS.find((s) => s.id === scenarioId) ??
      BRANCHING_SCENARIOS[0],
    [scenarioId],
  );

  const activeLoopScenario = useMemo(
    () =>
      stageMode === 'living-image' || stageMode === 'video'
        ? LOOP_SCENARIOS[0]
        : LOOP_SCENARIOS.find((s) => s.id === loopScenarioId) ?? LOOP_SCENARIOS[0],
    [stageMode, loopScenarioId],
  );

  const effectiveLoopCount =
    stageMode === 'living-image' || stageMode === 'video' ? 3 : loopTargetCount;

  const loopFrames = useMemo(
    () => buildLoopFrames(effectiveLoopCount, activeLoopScenario),
    [effectiveLoopCount, activeLoopScenario],
  );

  const currentLoopFrame =
    loopFrames[Math.min(loopFrameIdx, loopFrames.length - 1)] ?? loopFrames[0];

  const practiceLinearCommands = useMemo(
    () =>
      assembledByLesson.linear
        .filter(
          (b): b is AssembledFlowBlock & {commandType: CommandType} =>
            b.kind === 'action' && Boolean(b.commandType),
        )
        .map((b) => createBlock(b.commandType, b.uid)),
    [assembledByLesson.linear],
  );

  const activeLinearCommands =
    stageMode === 'practice' ? practiceLinearCommands : commands;
  const activeLinearStart =
    stageMode === 'practice'
      ? practiceLinearStart
      : stageMode === 'simulator' && customMode
        ? simStartPos
        : DEFAULT_START;
  const activeLinearGoal =
    stageMode === 'practice' ? activeLinearChallenge.goal : goal;

  const simFrames = useMemo(
    () => buildSimulationFrames(activeLinearCommands, activeLinearStart),
    [activeLinearCommands, activeLinearStart],
  );

  const currentSimFrame =
    simFrames[Math.min(simFrameIdx, simFrames.length - 1)] ?? simFrames[0];

  const linearActivePhase =
    stageMode === 'living-image' || stageMode === 'video'
      ? livingPhase
      : currentSimFrame.phaseIndex;

  const simStatus: 'idle' | 'running' | 'success' | 'boundary-error' | 'missed-goal' =
    useMemo(() => {
      if (currentSimFrame.boundaryError) return 'boundary-error';
      const isAtEnd = simFrameIdx >= simFrames.length - 1;
      if (isAtEnd) {
        const reached =
          currentSimFrame.robot.col === activeLinearGoal.col &&
          currentSimFrame.robot.row === activeLinearGoal.row;
        return reached ? 'success' : 'missed-goal';
      }
      if (simFrameIdx === 0 && !isPlaying) return 'idle';
      return 'running';
    }, [currentSimFrame, activeLinearGoal, isPlaying, simFrameIdx, simFrames.length]);

  // Linear Living Image Playback
  useEffect(() => {
    if (lesson !== 'linear' || stageMode !== 'living-image' || !isPlaying) return;

    const currentDuration =
      (LESSON_TIMELINE[livingPhase]?.durationMs ?? 2000) / speed;

    const timer = window.setTimeout(() => {
      setLivingPhase((prev) => {
        const next = prev + 1;
        if (next >= LESSON_TIMELINE.length) {
          if (loop) return 0;
          setIsPlaying(false);
          return prev;
        }
        if (next === 1 || next === 3) playStepSound(soundEnabled);
        else if (next === 2) playTurnSound(soundEnabled);
        else if (next === 4) playSuccessChime(soundEnabled);
        return next;
      });
    }, currentDuration);

    return () => window.clearTimeout(timer);
  }, [lesson, stageMode, isPlaying, livingPhase, speed, loop, soundEnabled]);

  // Linear Simulator & Practice Playback
  useEffect(() => {
    if (
      lesson !== 'linear' ||
      (stageMode !== 'simulator' && stageMode !== 'practice') ||
      !isPlaying
    )
      return;

    const frame = simFrames[simFrameIdx];
    const isEnd = simFrameIdx >= simFrames.length - 1;
    const delayMs =
      (isEnd ? 1400 : frame?.phaseIndex === 0 ? 750 : 620) / speed;

    const timer = window.setTimeout(() => {
      if (isEnd || frame?.boundaryError) {
        if (stageMode === 'practice') {
          setIsPlaying(false);
          return;
        }
        if (loop) {
          setSimFrameIdx(0);
        } else {
          setIsPlaying(false);
        }
        return;
      }

      const nextIdx = simFrameIdx + 1;
      const nextFrame = simFrames[nextIdx];
      setSimFrameIdx(nextIdx);

      if (nextFrame) {
        if (nextFrame.boundaryError) {
          playErrorBump(soundEnabled);
          if (stageMode === 'practice') {
            setIsPlaying(false);
            const curX = nextFrame.robot.col + 1;
            const curY = GRID_ROWS - nextFrame.robot.row;
            const curDir = DIRECTION_LABELS[nextFrame.robot.dir];
            setPracticeResult({
              status: 'failed',
              message: `Робот (${curX}, ${curY}) байрлалаас «${curDir}» чиглэлд талбайн хязгаараас гарлаа. Эргэх команд эсвэл алхмын тоогоо шалгаад дахин оролдоорой.`,
            });
          }
        } else if (nextIdx === simFrames.length - 1) {
          const reached =
            nextFrame.robot.col === activeLinearGoal.col &&
            nextFrame.robot.row === activeLinearGoal.row;
          if (reached) {
            playSuccessChime(soundEnabled);
            if (stageMode === 'practice') {
              setIsPlaying(false);
              recordPracticeSolve(activeLinearChallenge.id);
              setPracticeResult({
                status: 'passed',
                message:
                  'Мундаг байна! Оруулах утга болон шугаман алгоритмын дарааллыг зөв угсарч улаан туганд амжилттай хүрлээ (+10 оноо).',
              });
            }
          } else {
            playErrorBump(soundEnabled);
            if (stageMode === 'practice') {
              setIsPlaying(false);
              const endX = nextFrame.robot.col + 1;
              const endY = GRID_ROWS - nextFrame.robot.row;
              const endDir = DIRECTION_LABELS[nextFrame.robot.dir];
              const gX = activeLinearGoal.col + 1;
              const gY = GRID_ROWS - activeLinearGoal.row;
              setPracticeResult({
                status: 'failed',
                message: `Робот (${endX}, ${endY}) нүдэнд «${endDir}» зүг харж зогслоо — харин улаан туг (${gX}, ${gY}) нүдэнд байна. «Алхам» товчоор алхам тус бүрийг нь гүйлгэж хаана хазайсныг шалгаарай.`,
              });
            }
          }
        } else if (nextFrame.isTurning) {
          playTurnSound(soundEnabled);
        } else if (nextFrame.isMoving) {
          playStepSound(soundEnabled);
        }
      }
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [
    lesson,
    stageMode,
    isPlaying,
    simFrameIdx,
    simFrames,
    speed,
    loop,
    soundEnabled,
    activeLinearGoal,
    activeLinearChallenge.id,
  ]);

  // Branching Algorithm Playback (living-image, simulator & practice — 5 phases 0..4)
  useEffect(() => {
    if (lesson !== 'branching' || stageMode === 'video' || !isPlaying) return;

    const paceFactor = stageMode === 'practice' ? 0.58 : 1;
    const currentDuration =
      ((BRANCHING_TIMELINE[branchPhase]?.durationMs ?? 1800) * paceFactor) / speed;

    const timer = window.setTimeout(() => {
      const next = branchPhase + 1;
      if (next >= BRANCHING_TIMELINE.length) {
        if (stageMode === 'practice') {
          setIsPlaying(false);
          return;
        }
        if (loop) {
          setBranchPhase(0);
        } else {
          setIsPlaying(false);
        }
        return;
      }

      setBranchPhase(next);

      const isTrue =
        stageMode === 'living-image' || activeScenario.usesNumericScore
          ? score >= 60
          : boolCondition;

      if (next === 1 || next === 2) {
        playStepSound(soundEnabled);
      } else if (next === 3) {
        if (isTrue) playSuccessChime(soundEnabled);
        else playTurnSound(soundEnabled);
      } else if (next === 4) {
        if (stageMode === 'practice') {
          setIsPlaying(false);
          const ch = activeBranchChallenge;
          const scenarioOk = scenarioId === ch.requiredScenarioId;
          const formOk = branchingForm === ch.requiredForm;
          const condOk =
            ch.checkMode === 'score-pass'
              ? score >= 60
              : ch.checkMode === 'score-fail'
                ? score < 60
                : ch.checkMode === 'bool-true'
                  ? boolCondition
                  : !boolCondition;
          const blockOrderError = validateAssembledOrder(
            assembledByLesson.branching,
            ch.requiredBlocks,
            'branching',
            branchingForm,
          );

          if (scenarioOk && formOk && condOk && !blockOrderError) {
            playSuccessChime(soundEnabled);
            recordPracticeSolve(ch.id);
            setPracticeResult({
              status: 'passed',
              message:
                'Яг зөв! Оруулах утга, салаалалтын хэлбэр болон блок/үгэн дарааллыг алдаагүй угсарч гүйцэтгэлээ (+10 оноо).',
            });
          } else {
            playErrorBump(soundEnabled);
            const reasons: string[] = [];
            if (!scenarioOk) {
              const reqSc = BRANCHING_SCENARIOS.find(
                (s) => s.id === ch.requiredScenarioId,
              );
              reasons.push(`«${reqSc?.title ?? ''}» сценарийг сонгоно уу`);
            }
            if (!formOk) {
              reasons.push(
                ch.requiredForm === 'complete'
                  ? '«Гүйцэт салаалалт» хэлбэрийг сонгоно уу'
                  : '«Гүйцэт бус» салаалалтыг сонгоно уу',
              );
            }
            if (!condOk) {
              reasons.push('1. Оруулах утгыг (оноо эсвэл Тийм/Үгүй) бодлогод тааруулна уу');
            }
            if (blockOrderError) {
              reasons.push(blockOrderError);
            }
            setPracticeResult({
              status: 'failed',
              message: `Шалгалт амжилтгүй: ${reasons.join('; ')}.`,
            });
          }
        } else {
          playStepSound(soundEnabled);
        }
      }
    }, currentDuration);

    return () => window.clearTimeout(timer);
  }, [
    lesson,
    stageMode,
    isPlaying,
    branchPhase,
    speed,
    loop,
    soundEnabled,
    score,
    boolCondition,
    activeScenario.usesNumericScore,
    activeBranchChallenge,
    scenarioId,
    branchingForm,
    assembledByLesson.branching,
  ]);

  // Loop Algorithm Playback (living-image, simulator & practice)
  useEffect(() => {
    if (lesson !== 'loop' || stageMode === 'video' || !isPlaying) return;

    const paceFactor = stageMode === 'practice' ? 0.5 : 1;
    const currentDuration =
      ((currentLoopFrame?.durationMs ?? 1300) * paceFactor) / speed;

    const timer = window.setTimeout(() => {
      const next = loopFrameIdx + 1;
      if (next >= loopFrames.length) {
        if (stageMode === 'practice') {
          setIsPlaying(false);
          return;
        }
        if (loop) setLoopFrameIdx(0);
        else setIsPlaying(false);
        return;
      }

      setLoopFrameIdx(next);

      const nf = loopFrames[next];
      if (nf) {
        if (nf.nodeId === 'end') {
          if (stageMode === 'practice') {
            setIsPlaying(false);
            const ch = activeLoopChallenge;
            const scenarioOk = loopScenarioId === ch.requiredScenarioId;
            const countOk = loopTargetCount === ch.requiredTargetCount;
            const blockOrderError = validateAssembledOrder(
              assembledByLesson.loop,
              ch.requiredBlocks,
              'loop',
            );
            if (scenarioOk && countOk && !blockOrderError) {
              playSuccessChime(soundEnabled);
              recordPracticeSolve(ch.id);
              setPracticeResult({
                status: 'passed',
                message:
                  'Маш сайн! Оруулах утга, давталтын жиших шалгуур болон блок дарааллыг яг тааруулж гүйцэтгэлээ (+10 оноо).',
              });
            } else {
              playErrorBump(soundEnabled);
              const reasons: string[] = [];
              if (!scenarioOk) {
                const reqSc = LOOP_SCENARIOS.find(
                  (s) => s.id === ch.requiredScenarioId,
                );
                reasons.push(`«${reqSc?.title ?? ''}» шалгуурыг сонгоно уу`);
              }
              if (!countOk) {
                reasons.push(
                  `Оруулах утга N-ийг ${ch.requiredTargetCount} болгож тохируулна уу`,
                );
              }
              if (blockOrderError) {
                reasons.push(blockOrderError);
              }
              setPracticeResult({
                status: 'failed',
                message: `Тохиргоо таараагүй байна: ${reasons.join('; ')}.`,
              });
            }
          } else {
            playSuccessChime(soundEnabled);
          }
        } else if (nf.nodeId === 'loop-back') playTurnSound(soundEnabled);
        else if (
          nf.nodeId === 'input' ||
          nf.nodeId === 'action-1' ||
          nf.nodeId === 'action-2'
        )
          playStepSound(soundEnabled);
      }
    }, currentDuration);

    return () => window.clearTimeout(timer);
  }, [
    lesson,
    stageMode,
    isPlaying,
    loopFrameIdx,
    loopFrames,
    currentLoopFrame,
    speed,
    loop,
    soundEnabled,
    activeLoopChallenge,
    loopScenarioId,
    loopTargetCount,
    assembledByLesson.loop,
  ]);

  // Handlers
  const handleSwitchLesson = (nextLesson: LessonTopic) => {
    setActiveArea('lesson');
    setLesson(nextLesson);
    setLivingPhase(0);
    setSimFrameIdx(0);
    setBranchPhase(0);
    setLoopFrameIdx(0);
    setPracticeResult({status: 'idle', message: null});
    setMistakeLessonHint(null);
    if (
      stageMode === 'practice' &&
      nextLesson === 'linear' &&
      assembledByLesson.linear.length === 0
    ) {
      setPracticeLinearStart(activeLinearChallenge.start);
    }
    setIsPlaying(stageMode !== 'video' && stageMode !== 'practice');
  };

  const handleOpenLessonFromMistake = (
    targetLesson: LessonTopic,
    reason: string,
    from: 'hub' | 'deck',
  ) => {
    setActiveArea('lesson');
    setLesson(targetLesson);
    setStageMode('video');
    setLivingPhase(0);
    setSimFrameIdx(0);
    setBranchPhase(0);
    setLoopFrameIdx(0);
    setIsPlaying(false);
    setMistakeLessonHint({lesson: targetLesson, reason, from});
    window.setTimeout(() => {
      conceptRef.current?.scrollIntoView({behavior: 'smooth', block: 'start'});
    }, 120);
  };

  const handleOpenPractice = () => {
    setIsPlaying(false);
    setActiveArea('practice');
  };

  const handleTogglePlay = () => {
    if (stageMode === 'video') {
      setVideoPlaySignal((prev) => ({
        action: isPlaying ? 'pause' : 'play',
        seq: prev.seq + 1,
      }));
      return;
    }

    if (stageMode === 'practice' && !isPlaying && practiceResult.status !== 'running') {
      handleRunPracticeCheck();
      return;
    }

    if (!isPlaying) {
      if (lesson === 'linear') {
        if (stageMode === 'living-image' && livingPhase >= LESSON_TIMELINE.length - 1) {
          setLivingPhase(0);
        }
        if (
          (stageMode === 'simulator' || stageMode === 'practice') &&
          simFrameIdx >= simFrames.length - 1
        ) {
          setSimFrameIdx(0);
        }
      } else if (lesson === 'branching') {
        if (branchPhase >= BRANCHING_TIMELINE.length - 1) {
          setBranchPhase(0);
        }
      } else {
        if (loopFrameIdx >= loopFrames.length - 1) {
          setLoopFrameIdx(0);
        }
      }
    }
    setIsPlaying((prev) => !prev);
  };

  const handleSelectPhase = (targetPhase: number) => {
    if (stageMode !== 'video') {
      setIsPlaying(false);
    }
    if (lesson === 'branching') {
      const clamped = Math.max(0, Math.min(BRANCHING_TIMELINE.length - 1, targetPhase));
      setBranchPhase(clamped);
      return;
    }

    if (stageMode === 'living-image' || stageMode === 'video') {
      const clamped = Math.max(0, Math.min(LESSON_TIMELINE.length - 1, targetPhase));
      setLivingPhase(clamped);
    } else {
      let matchedIdx = 0;
      for (let i = 0; i < simFrames.length; i++) {
        if (simFrames[i].phaseIndex === targetPhase) {
          matchedIdx = i;
        }
      }
      setSimFrameIdx(matchedIdx);
    }
  };

  const handleJumpToLoopNode = (nodeId: LoopNodeId) => {
    if (stageMode !== 'video') {
      setIsPlaying(false);
    }
    const afterIdx = loopFrames.findIndex(
      (f, idx) => idx > loopFrameIdx && f.nodeId === nodeId,
    );
    if (afterIdx !== -1) {
      setLoopFrameIdx(afterIdx);
      return;
    }
    const firstIdx = loopFrames.findIndex((f) => f.nodeId === nodeId);
    if (firstIdx !== -1) {
      setLoopFrameIdx(firstIdx);
    }
  };

  const handleStepPrev = () => {
    setIsPlaying(false);
    if (lesson === 'loop') {
      setLoopFrameIdx((p) => Math.max(0, p - 1));
      return;
    }
    if (lesson === 'branching') {
      setBranchPhase((p) => Math.max(0, p - 1));
      return;
    }
    if (stageMode === 'living-image' || stageMode === 'video') {
      setLivingPhase((p) => Math.max(0, p - 1));
    } else {
      handleSelectPhase(Math.max(0, linearActivePhase - 1));
    }
  };

  const handleStepNext = () => {
    setIsPlaying(false);
    if (lesson === 'loop') {
      setLoopFrameIdx((p) => Math.min(loopFrames.length - 1, p + 1));
      return;
    }
    if (lesson === 'branching') {
      setBranchPhase((p) => Math.min(BRANCHING_TIMELINE.length - 1, p + 1));
      return;
    }
    if (stageMode === 'living-image' || stageMode === 'video') {
      setLivingPhase((p) => Math.min(LESSON_TIMELINE.length - 1, p + 1));
    } else {
      handleSelectPhase(
        Math.min(activeLinearCommands.length + 1, linearActivePhase + 1),
      );
    }
  };

  const handleReset = () => {
    setLivingPhase(0);
    setSimFrameIdx(0);
    setBranchPhase(0);
    setLoopFrameIdx(0);
    if (stageMode === 'practice') {
      setPracticeResult({status: 'running', message: null});
    }
    if (stageMode === 'video') {
      setVideoPlaySignal((prev) => ({action: 'restart', seq: prev.seq + 1}));
      setIsPlaying(true);
    } else {
      setIsPlaying(true);
    }
  };

  const handleSwitchMode = (mode: StageMode) => {
    setStageMode(mode);
    setLivingPhase(0);
    setSimFrameIdx(0);
    setBranchPhase(0);
    setLoopFrameIdx(0);
    setPracticeResult({status: 'idle', message: null});
    if (
      mode === 'practice' &&
      lesson === 'linear' &&
      assembledByLesson.linear.length === 0
    ) {
      setPracticeLinearStart(activeLinearChallenge.start);
    }
    setIsPlaying(mode !== 'video' && mode !== 'practice');
  };

  const handleSyncVideoCue = (cue: VideoCue) => {
    if (lesson === 'linear') {
      setLivingPhase(cue.phaseIndex);
    } else if (lesson === 'branching') {
      setBranchPhase(cue.phaseIndex);
    } else if (lesson === 'loop') {
      if (cue.loopNodeId) {
        const idx = loopFrames.findIndex((f) => f.nodeId === cue.loopNodeId);
        if (idx !== -1) setLoopFrameIdx(idx);
      }
    }
  };

  const handleToggleCustomMode = (custom: boolean) => {
    setCustomMode(custom);
    if (!custom) {
      setCommands(LESSON_COMMANDS);
      setSimStartPos(DEFAULT_START);
      setGoal(DEFAULT_GOAL);
    }
    setSimFrameIdx(0);
    setIsPlaying(false);
  };

  const handleAddCommand = (type: CommandType) => {
    if (commands.length >= 8) return;
    const uid = `cmd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setCommands((prev) => [...prev, createBlock(type, uid)]);
    setSimFrameIdx(0);
    setIsPlaying(false);
  };

  const handleRemoveCommand = (id: string) => {
    setCommands((prev) => prev.filter((c) => c.id !== id));
    setSimFrameIdx(0);
    setIsPlaying(false);
  };

  const handleMoveCommand = (id: string, dir: -1 | 1) => {
    setCommands((prev) => {
      const idx = prev.findIndex((c) => c.id === id);
      const target = idx + dir;
      if (idx === -1 || target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
    setSimFrameIdx(0);
    setIsPlaying(false);
  };

  const handleChangeSimStart = (pos: RobotPosition) => {
    setSimStartPos(pos);
    setSimFrameIdx(0);
    setIsPlaying(false);
  };

  const handleChangePracticeLinearStart = (pos: RobotPosition) => {
    setPracticeLinearStart(pos);
    setSimFrameIdx(0);
    setIsPlaying(false);
    setPracticeResult({status: 'idle', message: null});
  };

  const handleAddAssembledBlock = (template: Omit<AssembledFlowBlock, 'uid'>) => {
    setAssembledByLesson((prev) => {
      const list = prev[lesson];
      if (list.length >= 10) return prev;
      const uid = `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      return {
        ...prev,
        [lesson]: [...list, {...template, uid}],
      };
    });
    setSimFrameIdx(0);
    setBranchPhase(0);
    setLoopFrameIdx(0);
    setIsPlaying(false);
    setPracticeResult({status: 'idle', message: null});
  };

  const handleRemoveAssembledBlock = (uid: string) => {
    setAssembledByLesson((prev) => ({
      ...prev,
      [lesson]: prev[lesson].filter((b) => b.uid !== uid),
    }));
    setSimFrameIdx(0);
    setBranchPhase(0);
    setLoopFrameIdx(0);
    setIsPlaying(false);
    setPracticeResult({status: 'idle', message: null});
  };

  const handleMoveAssembledBlock = (uid: string, dir: -1 | 1) => {
    setAssembledByLesson((prev) => {
      const list = prev[lesson];
      const idx = list.findIndex((b) => b.uid === uid);
      const target = idx + dir;
      if (idx === -1 || target < 0 || target >= list.length) return prev;
      const copy = [...list];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return {...prev, [lesson]: copy};
    });
    setSimFrameIdx(0);
    setBranchPhase(0);
    setLoopFrameIdx(0);
    setIsPlaying(false);
    setPracticeResult({status: 'idle', message: null});
  };

  const handleClearAssembledBlocks = () => {
    setAssembledByLesson((prev) => ({
      ...prev,
      [lesson]: [],
    }));
    setSimFrameIdx(0);
    setBranchPhase(0);
    setLoopFrameIdx(0);
    setIsPlaying(false);
    setPracticeResult({status: 'idle', message: null});
  };

  const handleRestoreLessonCommands = () => {
    setCommands(LESSON_COMMANDS);
    setSimStartPos(DEFAULT_START);
    setGoal(DEFAULT_GOAL);
    setSimFrameIdx(0);
    setIsPlaying(true);
  };

  const handleSetGoal = (col: number, row: number) => {
    setGoal({col, row});
    setSimFrameIdx(0);
    setIsPlaying(false);
  };

  const handleSelectPracticeChallenge = (idx: number) => {
    setPracticeIdxByLesson((prev) => ({...prev, [lesson]: idx}));
    setSimFrameIdx(0);
    setBranchPhase(0);
    setLoopFrameIdx(0);
    setIsPlaying(false);
    setPracticeResult({status: 'idle', message: null});
    setAssembledByLesson((prev) => ({...prev, [lesson]: []}));
    if (lesson === 'linear') {
      const target =
        LINEAR_PRACTICE_CHALLENGES[
          Math.min(idx, LINEAR_PRACTICE_CHALLENGES.length - 1)
        ];
      setPracticeLinearStart(target.start);
    }
  };

  const handleRunPracticeCheck = () => {
    const blocks = assembledByLesson[lesson];
    if (blocks.length === 0) {
      playErrorBump(soundEnabled);
      setPracticeResult({
        status: 'failed',
        message: 'Эхлээд доорх сангаас блок схем эсвэл үгэн алхмуудыг нэмж угсарна уу.',
      });
      return;
    }

    if (lesson === 'linear') {
      const ch = activeLinearChallenge;
      const startMatches =
        practiceLinearStart.col === ch.start.col &&
        practiceLinearStart.row === ch.start.row &&
        practiceLinearStart.dir === ch.start.dir;
      if (!startMatches) {
        playErrorBump(soundEnabled);
        setPracticeResult({
          status: 'failed',
          message: `1. Оруулах утга хэсгийн гарааг бодлогын өгөгдөл (${ch.start.col + 1}, ${GRID_ROWS - ch.start.row}), ${DIRECTION_LABELS[ch.start.dir]} болгож тохируулна уу.`,
        });
        return;
      }

      const firstInputIdx = blocks.findIndex((b) => b.kind === 'input');
      const firstActionIdx = blocks.findIndex((b) => b.kind === 'action');
      let lastActionIdx = -1;
      for (let i = blocks.length - 1; i >= 0; i--) {
        if (blocks[i].kind === 'action') {
          lastActionIdx = i;
          break;
        }
      }
      const outputIdx = blocks.findIndex((b) => b.kind === 'output');

      if (ch.requireExplicitInputBlock && firstInputIdx === -1) {
        playErrorBump(soundEnabled);
        setPracticeResult({
          status: 'failed',
          message: 'Эхлээд «▱ Оруулах» блокийг эхний алхам болгон угсарна уу.',
        });
        return;
      }
      if (firstActionIdx === -1) {
        playErrorBump(soundEnabled);
        setPracticeResult({
          status: 'failed',
          message: 'Роботыг хөдөлгөх үйлдлийн блок (Урагш, Эргэх) нэмнэ үү.',
        });
        return;
      }
      if (firstInputIdx !== -1 && firstInputIdx > firstActionIdx) {
        playErrorBump(soundEnabled);
        setPracticeResult({
          status: 'failed',
          message: '«▱ Оруулах» блок нь хөдөлгөөний үйлдлүүдийн өмнө орсон байх ёстой.',
        });
        return;
      }
      if (outputIdx !== -1 && lastActionIdx !== -1 && outputIdx < lastActionIdx) {
        playErrorBump(soundEnabled);
        setPracticeResult({
          status: 'failed',
          message: '«▱ Хэвлэх (Үр дүн)» блок нь бүх хөдөлгөөний дараа орсон байх ёстой.',
        });
        return;
      }
    } else if (lesson === 'branching') {
      const ch = activeBranchChallenge;
      if (scenarioId !== ch.requiredScenarioId) {
        const reqSc = BRANCHING_SCENARIOS.find((s) => s.id === ch.requiredScenarioId);
        playErrorBump(soundEnabled);
        setPracticeResult({
          status: 'failed',
          message: `1. Оруулах утга хэсгээс «${reqSc?.title ?? ''}» сценарийг сонгоно уу.`,
        });
        return;
      }
      if (branchingForm !== ch.requiredForm) {
        playErrorBump(soundEnabled);
        setPracticeResult({
          status: 'failed',
          message:
            ch.requiredForm === 'complete'
              ? 'Бодлогын дагуу «Гүйцэт салаалалт» хэлбэрийг сонгоно уу.'
              : 'Бодлогын дагуу «Гүйцэт бус» салаалалт хэлбэрийг сонгоно уу.',
        });
        return;
      }
      const orderError = validateAssembledOrder(
        blocks,
        ch.requiredBlocks,
        'branching',
        branchingForm,
      );
      if (orderError) {
        playErrorBump(soundEnabled);
        setPracticeResult({
          status: 'failed',
          message: `Блок дараалал дутуу эсвэл буруу: ${orderError}.`,
        });
        return;
      }
    } else if (lesson === 'loop') {
      const ch = activeLoopChallenge;
      if (loopScenarioId !== ch.requiredScenarioId) {
        const reqSc = LOOP_SCENARIOS.find((s) => s.id === ch.requiredScenarioId);
        playErrorBump(soundEnabled);
        setPracticeResult({
          status: 'failed',
          message: `1. Оруулах утга хэсгээс «${reqSc?.title ?? ''}» шалгуурыг сонгоно уу.`,
        });
        return;
      }
      const orderError = validateAssembledOrder(
        blocks,
        ch.requiredBlocks,
        'loop',
      );
      if (orderError) {
        playErrorBump(soundEnabled);
        setPracticeResult({
          status: 'failed',
          message: `Давталтын блок дараалал дутуу эсвэл буруу: ${orderError}.`,
        });
        return;
      }
    }

    setSimFrameIdx(0);
    setBranchPhase(0);
    setLoopFrameIdx(0);
    setPracticeResult({status: 'running', message: null});
    setIsPlaying(true);
  };

  const handleReplayPractice = () => {
    setReplayCounts((prev) => ({
      ...prev,
      [activeChallengeId]: (prev[activeChallengeId] ?? 0) + 1,
    }));
    handleRunPracticeCheck();
  };

  const handleNextPracticeChallenge = () => {
    const total =
      lesson === 'linear'
        ? LINEAR_PRACTICE_CHALLENGES.length
        : lesson === 'branching'
          ? BRANCHING_PRACTICE_CHALLENGES.length
          : LOOP_PRACTICE_CHALLENGES.length;
    const nextIdx = Math.min(total - 1, practiceIdxByLesson[lesson] + 1);
    handleSelectPracticeChallenge(nextIdx);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element brand wordmark */}
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Алгоритм Студи
          </a>

          {/* Zone 2: Clean single-line text navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => handleSwitchLesson('linear')}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 border-b-2 ${
                activeArea === 'lesson' && lesson === 'linear'
                  ? 'border-sky-600 text-slate-900'
                  : 'border-transparent'
              }`}
            >
              Шугаман
            </button>
            <button
              type="button"
              onClick={() => handleSwitchLesson('branching')}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 border-b-2 ${
                activeArea === 'lesson' && lesson === 'branching'
                  ? 'border-sky-600 text-slate-900'
                  : 'border-transparent'
              }`}
            >
              Салаалсан
            </button>
            <button
              type="button"
              onClick={() => handleSwitchLesson('loop')}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 border-b-2 ${
                activeArea === 'lesson' && lesson === 'loop'
                  ? 'border-sky-600 text-slate-900'
                  : 'border-transparent'
              }`}
            >
              Давталттай
            </button>
            <button
              type="button"
              onClick={handleOpenPractice}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 border-b-2 ${
                activeArea === 'practice'
                  ? 'border-sky-600 text-slate-900'
                  : 'border-transparent'
              }`}
            >
              Бодлого бодох
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveArea('lesson');
                window.setTimeout(
                  () => conceptRef.current?.scrollIntoView({behavior: 'smooth'}),
                  60,
                );
              }}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 border-b-2 border-transparent"
            >
              Тайлбар
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            {activeArea === 'practice' ? (
              <button
                type="button"
                onClick={() => handleSwitchLesson(lesson)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Хичээл рүү буцах
              </button>
            ) : (
              <button
                type="button"
                onClick={handleTogglePlay}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        id="top"
        className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-8 py-6 sm:py-8 flex flex-col gap-8"
      >
        {/* Mobile Lesson & Practice Switcher */}
        <div className="flex md:hidden items-center gap-1 p-1 bg-slate-200/75 rounded-lg self-start overflow-x-auto max-w-full">
          <button
            type="button"
            onClick={() => handleSwitchLesson('linear')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeArea === 'lesson' && lesson === 'linear'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600'
            }`}
          >
            Шугаман
          </button>
          <button
            type="button"
            onClick={() => handleSwitchLesson('branching')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeArea === 'lesson' && lesson === 'branching'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600'
            }`}
          >
            Салаалсан
          </button>
          <button
            type="button"
            onClick={() => handleSwitchLesson('loop')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeArea === 'lesson' && lesson === 'loop'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600'
            }`}
          >
            Давталттай
          </button>
          <button
            type="button"
            onClick={handleOpenPractice}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeArea === 'practice'
                ? 'bg-white text-sky-700 shadow-xs'
                : 'text-slate-600'
            }`}
          >
            Бодлого бодох
          </button>
        </div>

        {activeArea === 'practice' ? (
          <PracticeHub
            user={user}
            accessToken={accessToken}
            soundEnabled={soundEnabled}
            onAuthUpdated={(nextUser, nextToken) => {
              setUser(nextUser);
              setAccessToken((prevToken) => nextToken ?? (nextUser ? prevToken : null));
            }}
            onProgressUpdated={(nextProgress) => {
              setStudentProgress(nextProgress);
            }}
            onOpenLesson={(targetLesson, reason) =>
              handleOpenLessonFromMistake(targetLesson, reason, 'hub')
            }
          />
        ) : (
          <>
        {/* Workspace Header & Segmented Mode Switch */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1.5">
              <span>Мэдээлэл зүйн хичээл</span>
              <span aria-hidden="true">·</span>
              <span>
                {lesson === 'linear' && 'Хичээл 01 · Шугаман алгоритм'}
                {lesson === 'branching' && 'Хичээл 02 · Салаалсан алгоритм'}
                {lesson === 'loop' && 'Хичээл 03 · Давталттай алгоритм'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {stageMode === 'video'
                  ? `Видео хэсэг (${VIDEO_SEGMENTS[lesson].durationLabel})`
                  : lesson === 'linear'
                  ? '3 үндсэн үйлдэл'
                  : lesson === 'branching'
                  ? 'Нөхцөлт салаалал'
                  : 'Давтах мөчлөг'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
              {lesson === 'linear' &&
                'Алгоритмын үйлдлийн дараалал ба роботын хөдөлгөөн'}
              {lesson === 'branching' &&
                'Салаалсан алгоритм ба нөхцөл шалгах бүтэц'}
              {lesson === 'loop' &&
                'Давталттай алгоритм ба үйлдлийг олон удаа давтах'}
            </h1>
          </div>

          {/* Workspace Mode Switcher (Video | Living Image | Simulator | Practice) */}
          <div className="flex items-center gap-1 p-1 bg-slate-200/75 rounded-lg self-start md:self-auto shrink-0 overflow-x-auto max-w-full">
            <button
              type="button"
              onClick={() => handleSwitchMode('video')}
              className={`inline-flex items-center gap-2 px-3 py-2 rounded-md text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                stageMode === 'video'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Video className="w-4 h-4 text-sky-600" />
              Видео бичлэг
            </button>
            <button
              type="button"
              onClick={() => handleSwitchMode('living-image')}
              className={`inline-flex items-center gap-2 px-3 py-2 rounded-md text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                stageMode === 'living-image'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ImageIcon className="w-4 h-4 text-sky-600" />
              Хөдөлгөөнт зураг
            </button>
            <button
              type="button"
              onClick={() => handleSwitchMode('simulator')}
              className={`inline-flex items-center gap-2 px-3 py-2 rounded-md text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                stageMode === 'simulator'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {lesson === 'linear' && <Grid3X3 className="w-4 h-4 text-sky-600" />}
              {lesson === 'branching' && <GitBranch className="w-4 h-4 text-sky-600" />}
              {lesson === 'loop' && <Repeat className="w-4 h-4 text-sky-600" />}
              Симулятор
            </button>
            <button
              type="button"
              onClick={() => handleSwitchMode('practice')}
              className={`inline-flex items-center gap-2 px-3 py-2 rounded-md text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                stageMode === 'practice'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ClipboardCheck className="w-4 h-4 text-sky-600" />
              Дадлага бодлого
            </button>
          </div>
        </div>

        {/* Two-Zone Sandbox Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 flex flex-col gap-3">
            {stageMode === 'practice' && (
              <div className="rounded-xl bg-white border border-sky-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2 shadow-xs">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs font-semibold text-sky-700">
                    <span>
                      {lesson === 'linear'
                        ? activeLinearChallenge.title
                        : lesson === 'branching'
                          ? activeBranchChallenge.title
                          : activeLoopChallenge.title}
                    </span>
                    {solvedChallenges[activeChallengeId] && (
                      <span className="text-emerald-700 font-semibold">· Бодсон</span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 mt-0.5 leading-snug">
                    {lesson === 'linear'
                      ? activeLinearChallenge.prompt
                      : lesson === 'branching'
                        ? activeBranchChallenge.prompt
                        : activeLoopChallenge.prompt}
                  </p>
                </div>
              </div>
            )}

            {stageMode === 'video' ? (
              <VideoLessonStage
                meta={VIDEO_SEGMENTS[lesson]}
                speed={speed}
                loop={loop}
                onSyncCue={handleSyncVideoCue}
                onPlayingChange={(playing) => setIsPlaying(playing)}
                externalPlaySignal={videoPlaySignal}
              />
            ) : (
              <>
                {lesson === 'linear' &&
                  (stageMode === 'living-image' ? (
                    <LivingImageStage
                      activePhase={livingPhase}
                      isPlaying={isPlaying}
                      onSelectPhase={handleSelectPhase}
                    />
                  ) : (
                    <SimulatorStage
                      robot={currentSimFrame.robot}
                      trail={currentSimFrame.trail}
                      goal={activeLinearGoal}
                      start={activeLinearStart}
                      isMoving={currentSimFrame.isMoving && isPlaying}
                      isTurning={currentSimFrame.isTurning && isPlaying}
                      status={simStatus}
                      customMode={stageMode === 'simulator' && customMode}
                      onSetGoal={handleSetGoal}
                      onReset={handleReset}
                    />
                  ))}

                {lesson === 'branching' &&
                  (stageMode === 'living-image' ? (
                    <BranchingLivingStage
                      activePhase={branchPhase}
                      score={score}
                      isPlaying={isPlaying}
                      onSelectPhase={handleSelectPhase}
                      onQuickSetScore={(newScore) => setScore(newScore)}
                    />
                  ) : (
                    <BranchingSimulatorStage
                      scenario={activeScenario}
                      branchingForm={branchingForm}
                      activePhase={branchPhase}
                      score={score}
                      boolCondition={boolCondition}
                      onSelectScenario={(id) => {
                        setScenarioId(id);
                        setBranchPhase(0);
                        setIsPlaying(false);
                        setPracticeResult({status: 'idle', message: null});
                      }}
                      onSelectBranchingForm={(form) => {
                        setBranchingForm(form);
                        setBranchPhase(0);
                        setIsPlaying(false);
                        setPracticeResult({status: 'idle', message: null});
                      }}
                      onSelectPhase={handleSelectPhase}
                    />
                  ))}

                {lesson === 'loop' &&
                  (stageMode === 'living-image' ? (
                    <LoopLivingStage
                      currentFrame={currentLoopFrame}
                      targetCount={effectiveLoopCount}
                      isPlaying={isPlaying}
                      onJumpToNode={handleJumpToLoopNode}
                    />
                  ) : (
                    <LoopSimulatorStage
                      scenario={activeLoopScenario}
                      currentFrame={currentLoopFrame}
                      targetCount={effectiveLoopCount}
                      onSelectScenario={(id) => {
                        setLoopScenarioId(id);
                        setLoopFrameIdx(0);
                        setIsPlaying(false);
                        setPracticeResult({status: 'idle', message: null});
                      }}
                      onJumpToNode={handleJumpToLoopNode}
                    />
                  ))}
              </>
            )}
          </div>

          <div className="lg:col-span-4">
            {stageMode === 'practice' ? (
              <PracticeDeck
                lesson={lesson}
                activeChallengeIdx={practiceIdxByLesson[lesson]}
                solvedIds={solvedChallenges}
                totalPracticeSolvedCount={totalPracticeSolvedCount}
                totalPracticeChallengesCount={allPracticeChallengesCount}
                resultStatus={practiceResult.status}
                resultMessage={practiceResult.message}
                replayCount={replayCounts[activeChallengeId] ?? 0}
                isPlaying={isPlaying}
                speed={speed}
                soundEnabled={soundEnabled}
                assembledBlocks={assembledByLesson[lesson]}
                linearStart={practiceLinearStart}
                linearGoal={activeLinearChallenge.goal}
                linearPhase={linearActivePhase}
                linearHasProgress={simFrameIdx > 0}
                branchPhase={branchPhase}
                score={score}
                boolCondition={boolCondition}
                branchingForm={branchingForm}
                branchScenario={activeScenario}
                loopFrame={currentLoopFrame}
                loopFrameIdx={loopFrameIdx}
                loopTotalFrames={loopFrames.length}
                loopTargetCount={loopTargetCount}
                loopScenario={activeLoopScenario}
                onSelectChallenge={handleSelectPracticeChallenge}
                onRunAndCheck={handleRunPracticeCheck}
                onReplayExecution={handleReplayPractice}
                onTogglePlay={handleTogglePlay}
                onStepPrev={handleStepPrev}
                onStepNext={handleStepNext}
                onResetExecution={() => {
                  setSimFrameIdx(0);
                  setBranchPhase(0);
                  setLoopFrameIdx(0);
                  setIsPlaying(false);
                  setPracticeResult({status: 'idle', message: null});
                }}
                onNextChallenge={handleNextPracticeChallenge}
                onChangeSpeed={setSpeed}
                onToggleSound={() => setSoundEnabled((s) => !s)}
                onAddAssembledBlock={handleAddAssembledBlock}
                onRemoveAssembledBlock={handleRemoveAssembledBlock}
                onMoveAssembledBlock={handleMoveAssembledBlock}
                onClearAssembledBlocks={handleClearAssembledBlocks}
                onChangeLinearStart={handleChangePracticeLinearStart}
                onChangeScore={(val) => {
                  setScore(val);
                  setBranchPhase(0);
                  setIsPlaying(false);
                  setPracticeResult({status: 'idle', message: null});
                }}
                onChangeBoolCondition={(val) => {
                  setBoolCondition(val);
                  setBranchPhase(0);
                  setIsPlaying(false);
                  setPracticeResult({status: 'idle', message: null});
                }}
                onChangeBranchingForm={(form) => {
                  setBranchingForm(form);
                  setBranchPhase(0);
                  setIsPlaying(false);
                  setPracticeResult({status: 'idle', message: null});
                }}
                onSelectBranchScenario={(id) => {
                  setScenarioId(id);
                  setBranchPhase(0);
                  setIsPlaying(false);
                  setPracticeResult({status: 'idle', message: null});
                }}
                onSelectLoopScenario={(id) => {
                  setLoopScenarioId(id);
                  setLoopFrameIdx(0);
                  setIsPlaying(false);
                  setPracticeResult({status: 'idle', message: null});
                }}
                onChangeLoopTargetCount={(count) => {
                  setLoopTargetCount(count);
                  setLoopFrameIdx(0);
                  setIsPlaying(false);
                  setPracticeResult({status: 'idle', message: null});
                }}
                onOpenDetailedLesson={() =>
                  handleOpenLessonFromMistake(
                    lesson,
                    practiceResult.message ??
                      'Алхамчилсан тайлбарыг үзээд дахин гүйцэтгэж шалгаарай.',
                    'deck',
                  )
                }
              />
            ) : (
              <>
                {lesson === 'linear' && (
                  <FlowchartDeck
                    stageMode={stageMode}
                    activePhase={linearActivePhase}
                    isPlaying={isPlaying}
                    speed={speed}
                    loop={loop}
                    soundEnabled={soundEnabled}
                    customMode={customMode}
                    commands={
                      stageMode === 'living-image' || stageMode === 'video'
                        ? LESSON_COMMANDS
                        : commands
                    }
                    startPosition={
                      stageMode === 'living-image' || stageMode === 'video'
                        ? DEFAULT_START
                        : customMode
                          ? simStartPos
                          : DEFAULT_START
                    }
                    goalPosition={
                      stageMode === 'living-image' || stageMode === 'video'
                        ? DEFAULT_GOAL
                        : goal
                    }
                    onTogglePlay={handleTogglePlay}
                    onStepPrev={handleStepPrev}
                    onStepNext={handleStepNext}
                    onReset={handleReset}
                    onSelectPhase={handleSelectPhase}
                    onChangeSpeed={setSpeed}
                    onToggleLoop={() => setLoop((l) => !l)}
                    onToggleSound={() => setSoundEnabled((s) => !s)}
                    onToggleCustomMode={handleToggleCustomMode}
                    onAddCommand={handleAddCommand}
                    onRemoveCommand={handleRemoveCommand}
                    onMoveCommand={handleMoveCommand}
                    onChangeStart={handleChangeSimStart}
                    onRestoreLessonCommands={handleRestoreLessonCommands}
                  />
                )}

                {lesson === 'branching' && (
                  <BranchingDeck
                    stageMode={stageMode}
                    activePhase={branchPhase}
                    isPlaying={isPlaying}
                    speed={speed}
                    loop={loop}
                    soundEnabled={soundEnabled}
                    score={score}
                    boolCondition={boolCondition}
                    branchingForm={branchingForm}
                    scenario={
                      stageMode === 'living-image' || stageMode === 'video'
                        ? BRANCHING_SCENARIOS[0]
                        : activeScenario
                    }
                    onTogglePlay={handleTogglePlay}
                    onStepPrev={handleStepPrev}
                    onStepNext={handleStepNext}
                    onReset={handleReset}
                    onSelectPhase={handleSelectPhase}
                    onChangeSpeed={setSpeed}
                    onToggleLoop={() => setLoop((l) => !l)}
                    onToggleSound={() => setSoundEnabled((s) => !s)}
                    onChangeScore={(val) => setScore(val)}
                    onChangeBoolCondition={(val) => setBoolCondition(val)}
                    onChangeBranchingForm={(form) => {
                      setBranchingForm(form);
                      setBranchPhase(0);
                    }}
                  />
                )}

                {lesson === 'loop' && (
                  <LoopDeck
                    stageMode={stageMode}
                    currentFrame={currentLoopFrame}
                    totalFrames={loopFrames.length}
                    isPlaying={isPlaying}
                    speed={speed}
                    loop={loop}
                    soundEnabled={soundEnabled}
                    targetCount={effectiveLoopCount}
                    scenario={activeLoopScenario}
                    onTogglePlay={handleTogglePlay}
                    onStepPrev={handleStepPrev}
                    onStepNext={handleStepNext}
                    onReset={handleReset}
                    onJumpToNode={handleJumpToLoopNode}
                    onChangeSpeed={setSpeed}
                    onToggleLoop={() => setLoop((l) => !l)}
                    onToggleSound={() => setSoundEnabled((s) => !s)}
                    onChangeTargetCount={(count) => {
                      setLoopTargetCount(count);
                      setLoopFrameIdx(0);
                    }}
                  />
                )}
              </>
            )}
          </div>
        </div>

        {/* Detailed Lesson Breakdown & Mistake Fix Guide */}
        <div ref={conceptRef}>
          <DetailedLessonGuide
            lesson={lesson}
            mistakeContext={
              mistakeLessonHint && mistakeLessonHint.lesson === lesson
                ? mistakeLessonHint.reason
                : null
            }
            onReturnToPractice={
              mistakeLessonHint?.from === 'deck'
                ? () => {
                    setMistakeLessonHint(null);
                    handleSwitchMode('practice');
                    window.scrollTo({top: 0, behavior: 'smooth'});
                  }
                : undefined
            }
            onOpenPracticeHub={
              mistakeLessonHint?.from === 'hub'
                ? () => {
                    setMistakeLessonHint(null);
                    handleOpenPractice();
                    window.scrollTo({top: 0, behavior: 'smooth'});
                  }
                : undefined
            }
          />
        </div>
          </>
        )}
      </main>

      <TutorChatWidget
        lesson={lesson}
        branchingForm={branchingForm}
        onOpenPractice={() => {
          setActiveArea('lesson');
          handleSwitchMode('practice');
        }}
      />
    </div>
  );
}
