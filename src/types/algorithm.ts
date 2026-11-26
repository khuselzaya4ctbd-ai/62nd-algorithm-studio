export type Direction = 'N' | 'E' | 'S' | 'W';

export type CommandType = 'FORWARD_3' | 'FORWARD_1' | 'TURN_RIGHT' | 'TURN_LEFT';

export type StageMode = 'video' | 'living-image' | 'simulator' | 'practice';

export interface AlgorithmBlock {
  id: string;
  type: CommandType;
  label: string;
  shortLabel: string;
  description: string;
  colorScheme: 'blue' | 'purple' | 'teal';
}

export interface TimelinePhase {
  index: number;
  nodeId: string;
  title: string;
  subtitle: string;
  durationMs: number;
}

export interface RobotPosition {
  col: number; // 0..5
  row: number; // 0..3 (0 is top/back, 3 is bottom/front)
  dir: Direction;
}

export type FlowBlockKind =
  | 'input'
  | 'action'
  | 'condition'
  | 'branch-true'
  | 'branch-false'
  | 'loop-back'
  | 'output';

export interface AssembledFlowBlock {
  uid: string;
  kind: FlowBlockKind;
  blockTitle: string;
  verbalText: string;
  commandType?: CommandType;
}

export const LESSON_TIMELINE: TimelinePhase[] = [
  {
    index: 0,
    nodeId: 'start',
    title: 'Эхлэл',
    subtitle: 'Робот гарааны цэг дээр бэлэн байдалд зогсож, алгоритмыг эхлүүлнэ.',
    durationMs: 1400,
  },
  {
    index: 1,
    nodeId: 'step-1',
    title: '1. Урагш 3 алхам',
    subtitle: 'Робот урд зүг рүү чиглэн шулуун шугамаар 3 нүд урагшилна.',
    durationMs: 2600,
  },
  {
    index: 2,
    nodeId: 'step-2',
    title: '2. Баруун тийш эргэ',
    subtitle: 'Робот байран дээрээ цагийн зүүний дагуу 90° баруун тийш эргэнэ.',
    durationMs: 2200,
  },
  {
    index: 3,
    nodeId: 'step-3',
    title: '3. Урагш 1 алхам',
    subtitle: 'Робот туг руу чиглэн сүүлийн 1 алхмаа хийж барианд хүрнэ.',
    durationMs: 2200,
  },
  {
    index: 4,
    nodeId: 'end',
    title: 'Төгсгөл — Даалгавар амжилттай!',
    subtitle: 'Бүх заавар зөв дарааллаар биелж, робот улаан туганд амжилттай хүрлээ.',
    durationMs: 2800,
  },
];

export const LESSON_COMMANDS: AlgorithmBlock[] = [
  {
    id: 'step-1',
    type: 'FORWARD_3',
    label: 'Урагш 3 алхам',
    shortLabel: 'Урагш 3',
    description: 'Өөрийн харсан зүг рүү 3 нүд урагшилна.',
    colorScheme: 'blue',
  },
  {
    id: 'step-2',
    type: 'TURN_RIGHT',
    label: 'Баруун тийш эргэ',
    shortLabel: 'Баруун 90°',
    description: 'Байран дээрээ 90 градус баруун тийш эргэнэ.',
    colorScheme: 'purple',
  },
  {
    id: 'step-3',
    type: 'FORWARD_1',
    label: 'Урагш 1 алхам',
    shortLabel: 'Урагш 1',
    description: 'Шинэ чиглэлээрээ 1 нүд урагш алхана.',
    colorScheme: 'blue',
  },
];

export const DIRECTION_LABELS: Record<Direction, string> = {
  N: 'Хойд ↑',
  E: 'Баруун →',
  S: 'Өмнөд ↓',
  W: 'Зүүн ←',
};

export const DIRECTION_ANGLES: Record<Direction, number> = {
  N: 0,
  E: 90,
  S: 180,
  W: 270,
};

export type LessonTopic = 'linear' | 'branching' | 'loop';

export type BranchingForm = 'complete' | 'incomplete';

export interface BranchingScenario {
  id: 'exam' | 'traffic' | 'weather';
  title: string;
  inputLabel: string;
  conditionLabel: string;
  trueLabel: string;
  falseLabel: string;
  trueOutcome: string;
  falseOutcome: string;
  usesNumericScore: boolean;
}

export const BRANCHING_SCENARIOS: BranchingScenario[] = [
  {
    id: 'exam',
    title: 'Шалгалтын оноо',
    inputLabel: 'Нийт оноо',
    conditionLabel: 'Нийт оноо ≥ 60 уу?',
    trueLabel: 'Тийм',
    falseLabel: 'Үгүй',
    trueOutcome: 'Тэнцсэн',
    falseOutcome: 'Тэнцсэнгүй',
    usesNumericScore: true,
  },
  {
    id: 'traffic',
    title: 'Замын хөдөлгөөн',
    inputLabel: 'Ногоон гэрэл',
    conditionLabel: 'Ногоон гэрэл ассан уу?',
    trueLabel: 'Тийм',
    falseLabel: 'Үгүй',
    trueOutcome: 'Зам хөндлөн гар',
    falseOutcome: 'Зогсож хүлээ',
    usesNumericScore: false,
  },
  {
    id: 'weather',
    title: 'Цаг агаарын нөхцөл',
    inputLabel: 'Бороо орох эсэх',
    conditionLabel: 'Бороо орж байна уу?',
    trueLabel: 'Тийм',
    falseLabel: 'Үгүй',
    trueOutcome: 'Шүхэр авч яв',
    falseOutcome: 'Энгийн хувцастай гар',
    usesNumericScore: false,
  },
];

// 5 phases: 0 Start -> 1 Input -> 2 Condition -> 3 Branch Action -> 4 End
export const BRANCHING_TIMELINE: TimelinePhase[] = [
  {
    index: 0,
    nodeId: 'start',
    title: 'Эхлэл',
    subtitle: 'AI багш салаалсан алгоритмыг эхлүүлж байна.',
    durationMs: 1300,
  },
  {
    index: 1,
    nodeId: 'input',
    title: 'Оруулах утга хүлээн авах',
    subtitle: 'Нөхцөл шалгахаас өмнө гараас өгөгдөл (оноо эсвэл төлөв)-ийг оруулна.',
    durationMs: 1700,
  },
  {
    index: 2,
    nodeId: 'condition',
    title: 'Нөхцөл шалгах: Нийт оноо ≥ 60 уу?',
    subtitle: 'Ромбо дүрс буюу нөхцөл шалгах блок нь оруулсан утга нөхцөлийг хангаж буй эсэхийг шалгана.',
    durationMs: 2400,
  },
  {
    index: 3,
    nodeId: 'branch',
    title: 'Салааны үйлдэл биелэх',
    subtitle: 'Нөхцөлийн үр дүнгээс хамааран «Тийм» эсвэл «Үгүй» гэсэн зөвхөн нэг салааг сонгон гүйцэтгэнэ.',
    durationMs: 2400,
  },
  {
    index: 4,
    nodeId: 'end',
    title: 'Дуусах',
    subtitle: 'Сонгогдсон салааны үйлдэл дууссаны дараа урсгал нэгдэж алгоритм өндөрлөнө.',
    durationMs: 2000,
  },
];

export type LoopNodeId =
  | 'start'
  | 'input'
  | 'condition'
  | 'action-1'
  | 'action-2'
  | 'loop-back'
  | 'end';

export interface LoopScenario {
  id: 'tea-count' | 'tea-dissolve' | 'tea-volume' | 'steps' | 'water';
  visualType: 'tea' | 'steps' | 'water';
  title: string;
  compareSubject: string;
  compareReference: string;
  conditionTemplate: (target: number) => string;
  formatCurrent: (iteration: number, target: number) => string;
  formatTarget: (target: number) => string;
  action1Label: string;
  action2Label: string;
  endOutcome: string;
  unitLabel: string;
}

export const LOOP_SCENARIOS: LoopScenario[] = [
  {
    id: 'tea-count',
    visualType: 'tea',
    title: 'Хутгах тоогоор',
    compareSubject: 'Одоогийн хутгасан тоо (i)',
    compareReference: 'Зорилтот хутгалтын тоо (N)',
    conditionTemplate: (target) => `Хутгасан тоо < ${target} уу?`,
    formatCurrent: (iteration) => `${iteration} удаа`,
    formatTarget: (target) => `${target} удаа`,
    action1Label: 'Ус нэмэх',
    action2Label: 'Сайтар хутгах (+1)',
    endOutcome: 'Цай жигд хутгагдаж бэлэн боллоо!',
    unitLabel: 'удаа',
  },
  {
    id: 'tea-dissolve',
    visualType: 'tea',
    title: 'Уусалтаар жиших',
    compareSubject: 'Сахар, идээний уусалт (%)',
    compareReference: 'Бүрэн ууссан жишиг (100%)',
    conditionTemplate: () => `Цайны уусалт < 100% уу?`,
    formatCurrent: (iteration, target) =>
      `${Math.round((iteration / target) * 100)}%`,
    formatTarget: () => '100%',
    action1Label: 'Амталж шалгах',
    action2Label: 'Хутгаж уусгах',
    endOutcome: 'Сахар 100% уусаж цай бэлэн боллоо!',
    unitLabel: 'удаа',
  },
  {
    id: 'tea-volume',
    visualType: 'tea',
    title: 'Аяганы хэмжээгээр',
    compareSubject: 'Аяганд орсон шингэн (мл)',
    compareReference: 'Бүрэн дүүргэх жишиг (250 мл)',
    conditionTemplate: () => `Шингэний хэмжээ < 250 мл үү?`,
    formatCurrent: (iteration, target) =>
      `${Math.round((iteration / target) * 250)} мл`,
    formatTarget: () => '250 мл',
    action1Label: 'Халуун ус нэмэх',
    action2Label: 'Хутгаж жигдрүүлэх',
    endOutcome: 'Аяга 250 мл дүүрч цай бэлэн боллоо!',
    unitLabel: 'удаа',
  },
  {
    id: 'steps',
    visualType: 'steps',
    title: 'Шат өгсөх',
    compareSubject: 'Өгссөн шатны тоо',
    compareReference: 'Нийт шатны тоо',
    conditionTemplate: (target) => `Өгссөн шат < ${target} уу?`,
    formatCurrent: (iteration) => `${iteration} шат`,
    formatTarget: (target) => `${target} шат`,
    action1Label: 'Баруун хөл тавих',
    action2Label: 'Зүүн хөл тавих',
    endOutcome: 'Оргилд гарлаа!',
    unitLabel: 'алхам',
  },
  {
    id: 'water',
    visualType: 'water',
    title: 'Цэцэг услах',
    compareSubject: 'Усалсан цэцгийн тоо',
    compareReference: 'Нийт цэцгийн тоо',
    conditionTemplate: (target) => `Усалсан цэцэг < ${target} үү?`,
    formatCurrent: (iteration) => `${iteration} цэцэг`,
    formatTarget: (target) => `${target} цэцэг`,
    action1Label: 'Ус хийх',
    action2Label: 'Дараагийн цэцэг рүү',
    endOutcome: 'Бүх цэцэг услагдлаа!',
    unitLabel: 'цэцэг',
  },
];

export interface LoopFrame {
  index: number;
  nodeId: LoopNodeId;
  iteration: number;
  activePass: number;
  conditionResult: 'true' | 'false' | null;
  currentValueLabel: string;
  targetValueLabel: string;
  comparisonFormula: string;
  title: string;
  subtitle: string;
  durationMs: number;
}

export function buildLoopFrames(
  targetCount: number,
  scenario: LoopScenario,
): LoopFrame[] {
  const frames: LoopFrame[] = [];
  let idx = 0;

  const targetLbl = scenario.formatTarget(targetCount);

  frames.push({
    index: idx++,
    nodeId: 'start',
    iteration: 0,
    activePass: 0,
    conditionResult: null,
    currentValueLabel: scenario.formatCurrent(0, targetCount),
    targetValueLabel: targetLbl,
    comparisonFormula: `N = ${targetCount} ${scenario.unitLabel}`,
    title: 'Эхлэл',
    subtitle: 'Давталттай алгоритмыг эхлүүлж байна.',
    durationMs: 1200,
  });

  frames.push({
    index: idx++,
    nodeId: 'input',
    iteration: 0,
    activePass: 0,
    conditionResult: null,
    currentValueLabel: scenario.formatCurrent(0, targetCount),
    targetValueLabel: targetLbl,
    comparisonFormula: `Оруулах: N = ${targetCount} (${targetLbl})`,
    title: `Оруулах утга: ${targetLbl}`,
    subtitle: `Гараас зорилтот утга N = ${targetCount} (${scenario.compareReference}: ${targetLbl}) болон эхлэх утга ${scenario.formatCurrent(0, targetCount)}-г оруулна.`,
    durationMs: 1500,
  });

  for (let i = 0; i < targetCount; i++) {
    const pass = i + 1;
    const curBefore = scenario.formatCurrent(i, targetCount);
    const curAfter = scenario.formatCurrent(pass, targetCount);

    frames.push({
      index: idx++,
      nodeId: 'condition',
      iteration: i,
      activePass: pass,
      conditionResult: 'true',
      currentValueLabel: curBefore,
      targetValueLabel: targetLbl,
      comparisonFormula: `${curBefore} < ${targetLbl} → Тийм`,
      title: `Жиших алхам: ${curBefore} < ${targetLbl} → Тийм`,
      subtitle: `${scenario.compareSubject} (${curBefore})-г ${scenario.compareReference} (${targetLbl})-тай жишихэд бага тул «Тийм» салаагаар орно.`,
      durationMs: 1550,
    });

    frames.push({
      index: idx++,
      nodeId: 'action-1',
      iteration: i,
      activePass: pass,
      conditionResult: 'true',
      currentValueLabel: curBefore,
      targetValueLabel: targetLbl,
      comparisonFormula: `${curBefore} < ${targetLbl}`,
      title: `${pass}-р давталт: ${scenario.action1Label}`,
      subtitle: `Жишилтийн хариу «Тийм» тул «${scenario.action1Label}» үйлдлийг гүйцэтгэнэ.`,
      durationMs: 1300,
    });

    frames.push({
      index: idx++,
      nodeId: 'action-2',
      iteration: pass,
      activePass: pass,
      conditionResult: 'true',
      currentValueLabel: curAfter,
      targetValueLabel: targetLbl,
      comparisonFormula: `Шинэ утга: ${curAfter}`,
      title: `${pass}-р давталт: ${scenario.action2Label}`,
      subtitle: `«${scenario.action2Label}» хийснээр одоогийн утга ${curBefore}-аас ${curAfter} болж шинэчлэгдэнэ.`,
      durationMs: 1300,
    });

    frames.push({
      index: idx++,
      nodeId: 'loop-back',
      iteration: pass,
      activePass: pass,
      conditionResult: 'true',
      currentValueLabel: curAfter,
      targetValueLabel: targetLbl,
      comparisonFormula: `${curAfter} ↔ ${targetLbl} дахин жиших`,
      title: `Буцаж жиших (${curAfter} ба ${targetLbl})`,
      subtitle: `Одоогийн утга ${curAfter} болсон тул ${targetLbl}-д хүрсэн эсэхийг дахин жишихээр ромбо руу буцна.`,
      durationMs: 1100,
    });
  }

  const finalCur = scenario.formatCurrent(targetCount, targetCount);

  frames.push({
    index: idx++,
    nodeId: 'condition',
    iteration: targetCount,
    activePass: targetCount,
    conditionResult: 'false',
    currentValueLabel: finalCur,
    targetValueLabel: targetLbl,
    comparisonFormula: `${finalCur} = ${targetLbl} → Үгүй`,
    title: `Жиших алхам: ${finalCur} < ${targetLbl} → Үгүй`,
    subtitle: `${scenario.compareSubject} (${finalCur}) нь ${scenario.compareReference} (${targetLbl})-тай тэнцсэн тул нөхцөл «Үгүй» болж давталт зогсоно.`,
    durationMs: 1750,
  });

  frames.push({
    index: idx++,
    nodeId: 'end',
    iteration: targetCount,
    activePass: targetCount,
    conditionResult: 'false',
    currentValueLabel: finalCur,
    targetValueLabel: targetLbl,
    comparisonFormula: `Зорилт биелсэн (${finalCur})`,
    title: `Дуусах — ${scenario.endOutcome}`,
    subtitle: 'Жиших нөхцөл бүрэн хангагдсан тул давталтын мөчлөгөөс гарч алгоритм дууслаа.',
    durationMs: 2100,
  });

  return frames;
}

export interface VideoCue {
  timeSec: number;
  label: string;
  caption: string;
  phaseIndex: number;
  loopNodeId?: LoopNodeId;
}

export interface VideoSegmentMeta {
  lesson: LessonTopic;
  title: string;
  clipUrl: string;
  fullVideoUrl: string;
  posterUrl: string;
  durationLabel: string;
  sourceRangeLabel: string;
  cues: VideoCue[];
}

export const VIDEO_SEGMENTS: Record<LessonTopic, VideoSegmentMeta> = {
  linear: {
    lesson: 'linear',
    title: 'Шугаман алгоритм — Роботын хөдөлгөөн',
    clipUrl: '/assets/video/linear_algorithm.mp4',
    fullVideoUrl: '/assets/aistudio/__________cdf85549.mp4',
    posterUrl: '/assets/aistudio/9f38b4b6-ce4a-49e8-b076-0a74e99c1cc8_801ebaa6.png',
    durationLabel: '0:08',
    sourceRangeLabel: '00:00 – 00:08',
    cues: [
      {
        timeSec: 0,
        label: 'Эхлэл ба Оруулах утга',
        caption: 'Сурагч гарааны утгыг танилцуулж, робот гарааны цэгт бэлдэнэ.',
        phaseIndex: 0,
      },
      {
        timeSec: 1.0,
        label: '1. Урагш 3 алхам',
        caption: 'Робот чигээрээ 3 нүд алхам хийн урагшилна.',
        phaseIndex: 1,
      },
      {
        timeSec: 3.1,
        label: '2. Баруун тийш эргэ',
        caption: 'Робот байран дээрээ 90° баруун тийш эргэнэ.',
        phaseIndex: 2,
      },
      {
        timeSec: 5.0,
        label: '3. Урагш 1 алхам',
        caption: 'Урагш 1 алхам алхаж улаан туг буюу барианд орно.',
        phaseIndex: 3,
      },
      {
        timeSec: 7.0,
        label: 'Төгсгөл',
        caption: 'Даалгавар амжилттай гүйцэтгэгдэж робот баярлана.',
        phaseIndex: 4,
      },
    ],
  },
  branching: {
    lesson: 'branching',
    title: 'Салаалсан алгоритм — Нөхцөл шалгах',
    clipUrl: '/assets/video/branching_algorithm.mp4',
    fullVideoUrl: '/assets/aistudio/__________cdf85549.mp4',
    posterUrl: '/assets/aistudio/AI_Robot_Teaches_Branching_Algorithms_79feaef7.png',
    durationLabel: '0:10',
    sourceRangeLabel: '00:08 – 00:18',
    cues: [
      {
        timeSec: 0,
        label: 'Эхлэл ба Оруулах утга',
        caption: 'Салаалсан алгоритм нь оруулсан утга дээр үндэслэн нөхцөл шалгаж ажиллана.',
        phaseIndex: 0,
      },
      {
        timeSec: 3.2,
        label: 'Нөхцөл: Нийт оноо ≥ 60 уу?',
        caption: 'Оруулсан оноо 60-аас их эсэхийг ромбо нөхцөлөөр шалгана.',
        phaseIndex: 2,
      },
      {
        timeSec: 6.2,
        label: 'Салаа: Тэнцсэн / Тэнцсэнгүй',
        caption: 'Оноо 60-аас их бол Тэнцсэн, үгүй бол Тэнцсэнгүй салаа руу орно.',
        phaseIndex: 3,
      },
      {
        timeSec: 8.6,
        label: 'Дуусах',
        caption: 'Сонгогдсон салааны үйлдэл биелсний дараа алгоритм дуусна.',
        phaseIndex: 4,
      },
    ],
  },
  loop: {
    lesson: 'loop',
    title: 'Давталттай алгоритм — Цай хийх жишээ',
    clipUrl: '/assets/video/loop_algorithm.mp4',
    fullVideoUrl: '/assets/aistudio/__________cdf85549.mp4',
    posterUrl: '/assets/aistudio/Robot_Teacher_Explains_Tea-Making_Loops_8168cfbf.png',
    durationLabel: '0:10',
    sourceRangeLabel: '00:18 – 00:29',
    cues: [
      {
        timeSec: 0,
        label: 'Эхлэл ба Оруулах (N = 3)',
        caption: 'Давталттай алгоритм эхэлж давталтын тоо N = 3 утгыг оруулна.',
        phaseIndex: 0,
        loopNodeId: 'start',
      },
      {
        timeSec: 2.5,
        label: 'Нөхцөл: Цай 3 удаа болоогүй юу?',
        caption: 'Цай хутгах үйлдэл нь давталт болж буйг сурагч анзаарна.',
        phaseIndex: 1,
        loopNodeId: 'condition',
      },
      {
        timeSec: 4.5,
        label: 'Ус нэмэх ба Сайтар хутгах',
        caption: 'Робот багш цайг хутгаж, давталтын бие 3 удаа давтагдана.',
        phaseIndex: 2,
        loopNodeId: 'action-2',
      },
      {
        timeSec: 7.5,
        label: 'Дуусах (3 удаагийн дараа)',
        caption: 'Цайг 3 удаа хутгасны дараа нөхцөл дуусаж үйлдэл өндөрлөнө.',
        phaseIndex: 3,
        loopNodeId: 'end',
      },
    ],
  },
};

export interface LinearPracticeChallenge {
  id: string;
  title: string;
  prompt: string;
  hint: string;
  start: RobotPosition;
  goal: {col: number; row: number};
  requireExplicitInputBlock: boolean;
}

export const LINEAR_PRACTICE_CHALLENGES: LinearPracticeChallenge[] = [
  {
    id: 'lin-1',
    title: 'Бодлого 1 · Баруун жигүүр',
    prompt:
      'Оруулах утга: Гараа (3, 1), чиглэл «Хойд ↑». Роботыг (6, 2) нүдэн дэх улаан туг руу хүргэх шугаман алгоритмын блок схем эсвэл үгэн дарааллыг угсарна уу.',
    hint: 'Оруулах: (3, 1), Хойд ↑ → Урагш 1 → Баруун 90° → Урагш 3 → Үр дүн гаргах.',
    start: {col: 2, row: 3, dir: 'N'},
    goal: {col: 5, row: 2},
    requireExplicitInputBlock: true,
  },
  {
    id: 'lin-2',
    title: 'Бодлого 2 · Зүүн дээд булан',
    prompt:
      'Оруулах утга: Гараа (3, 1), чиглэл «Хойд ↑». Роботыг зүүн дээд (2, 4) нүдний туг руу хүргэх блок дарааллыг угсарч гүйцэтгээрэй.',
    hint: 'Оруулах: (3, 1), Хойд ↑ → Урагш 3 → Зүүн 90° → Урагш 1 → Үр дүн гаргах.',
    start: {col: 2, row: 3, dir: 'N'},
    goal: {col: 1, row: 0},
    requireExplicitInputBlock: true,
  },
  {
    id: 'lin-3',
    title: 'Бодлого 3 · Хоёр эргэлттэй зам',
    prompt:
      'Оруулах утга: Гараа (3, 1), чиглэл «Хойд ↑». Роботыг (4, 3) нүдэн дэх улаан туганд хүргэхийн тулд хоёр эргэлттэй шугаман алгоритм угсарна уу.',
    hint: 'Оруулах: (3, 1), Хойд ↑ → Урагш 1 → Баруун 90° → Урагш 1 → Зүүн 90° → Урагш 1.',
    start: {col: 2, row: 3, dir: 'N'},
    goal: {col: 3, row: 1},
    requireExplicitInputBlock: true,
  },
  {
    id: 'lin-4',
    title: 'Бодлого 4 · Зүүн доод булангаас баруун дээш',
    prompt:
      'Оруулах утга: Гараа (1, 1), чиглэл «Хойд ↑». Роботыг (4, 4) нүдний туг руу хүргэх блок схем эсвэл үгэн алхмуудыг дарааллаар угсарч шалгаарай.',
    hint: 'Оруулах: (1, 1), Хойд ↑ → Урагш 3 → Баруун 90° → Урагш 3 → Үр дүн гаргах.',
    start: {col: 0, row: 3, dir: 'N'},
    goal: {col: 3, row: 0},
    requireExplicitInputBlock: true,
  },
  {
    id: 'lin-5',
    title: 'Бодлого 5 · Шулуун аялал',
    prompt:
      'Оруулах утга: Гараа (1, 2), чиглэл «Баруун →». Роботыг эргэлт хийлгүйгээр шууд (5, 2) нүдэн дэх туганд хүргэх шугаман алгоритм угсарна уу.',
    hint: 'Оруулах: (1, 2), Баруун → → Урагш 3 → Урагш 1 (нийт 4 алхам) → Үр дүн гаргах.',
    start: {col: 0, row: 2, dir: 'E'},
    goal: {col: 4, row: 2},
    requireExplicitInputBlock: true,
  },
];

export interface BranchingPracticeChallenge {
  id: string;
  title: string;
  prompt: string;
  hint: string;
  requiredScenarioId: BranchingScenario['id'];
  requiredForm: BranchingForm;
  checkMode: 'score-pass' | 'score-fail' | 'bool-true' | 'bool-false';
  requiredBlocks: FlowBlockKind[];
}

export const BRANCHING_PRACTICE_CHALLENGES: BranchingPracticeChallenge[] = [
  {
    id: 'br-1',
    title: 'Бодлого 1 · Шалгалтын босго (Тэнцсэн)',
    prompt:
      '«Шалгалтын оноо» сценари дээр Гүйцэт салаалалт сонгон Оруулах утгад 60 болон түүнээс их оноо оруулаад, Оруулах → ◇ Нөхцөл → Тийм («Тэнцсэн») болон Үгүй («Тэнцсэнгүй») хоёр салааг угсарч гүйцэтгээрэй.',
    hint: '«Гүйцэт салаалалт» + Оноо ≥ 60 → Оруулах → ◇ Нөхцөл → Тийм салаа → Үгүй салаа.',
    requiredScenarioId: 'exam',
    requiredForm: 'complete',
    checkMode: 'score-pass',
    requiredBlocks: ['input', 'condition', 'branch-true', 'branch-false'],
  },
  {
    id: 'br-2',
    title: 'Бодлого 2 · Бороогүй өдөр',
    prompt:
      '«Цаг агаарын нөхцөл» сценари дээр Гүйцэт бус салаалалт сонгож, Оруулах утга = «Үгүй (Худал)» болгоод бороо орохгүй үед шүхэр авалгүй шууд дуусах блок схем угсарна уу.',
    hint: '«Гүйцэт бус» + Оруулах (Үгүй) → Оруулах → ◇ Нөхцөл → Тийм салаа (Үгүй салаа нэмэхгүй).',
    requiredScenarioId: 'weather',
    requiredForm: 'incomplete',
    checkMode: 'bool-false',
    requiredBlocks: ['input', 'condition', 'branch-true'],
  },
  {
    id: 'br-3',
    title: 'Бодлого 3 · Улаан гэрэл',
    prompt:
      '«Замын хөдөлгөөн» сценари дээр Гүйцэт салаалалт сонгож, Оруулах утга = «Үгүй» (ногоон гэрэл асаагүй) үед «Зогсож хүлээ» салаа ажиллах хоёр салаатай блок схем угсарна уу.',
    hint: '«Гүйцэт салаалалт» + Оруулах (Үгүй) → Оруулах → ◇ Нөхцөл → Тийм салаа → Үгүй салаа.',
    requiredScenarioId: 'traffic',
    requiredForm: 'complete',
    checkMode: 'bool-false',
    requiredBlocks: ['input', 'condition', 'branch-true', 'branch-false'],
  },
  {
    id: 'br-4',
    title: 'Бодлого 4 · Шалгалтад дахин бэлдэх',
    prompt:
      '«Шалгалтын оноо» сценари дээр 60-аас бага оноо (жишээ нь 45) оруулж, Гүйцэт салаалалтын Тийм болон Үгүй хоёр салааг угсран «Тэнцсэнгүй» салааг гүйцэтгээрэй.',
    hint: '«Гүйцэт салаалалт» + Оноо < 60 → Оруулах → ◇ Нөхцөл → Тийм салаа → Үгүй салаа.',
    requiredScenarioId: 'exam',
    requiredForm: 'complete',
    checkMode: 'score-fail',
    requiredBlocks: ['input', 'condition', 'branch-true', 'branch-false'],
  },
  {
    id: 'br-5',
    title: 'Бодлого 5 · Ногоон гэрэл ба зам гарах',
    prompt:
      '«Замын хөдөлгөөн» сценари дээр Ногоон гэрэл ассан (Оруулах утга = «Тийм») үед зөвхөн зам хөндлөн гарах үйлдэлтэй Гүйцэт бус салаалалт угсарна уу.',
    hint: '«Гүйцэт бус» + Оруулах (Тийм) → Оруулах → ◇ Нөхцөл → Тийм салаа.',
    requiredScenarioId: 'traffic',
    requiredForm: 'incomplete',
    checkMode: 'bool-true',
    requiredBlocks: ['input', 'condition', 'branch-true'],
  },
];

export interface LoopPracticeChallenge {
  id: string;
  title: string;
  prompt: string;
  hint: string;
  requiredScenarioId: LoopScenario['id'];
  requiredTargetCount: number;
  requiredBlocks: FlowBlockKind[];
}

export const LOOP_PRACTICE_CHALLENGES: LoopPracticeChallenge[] = [
  {
    id: 'lp-1',
    title: 'Бодлого 1 · Цайг 4 удаа хутгах',
    prompt:
      '«Хутгах тоогоор» жиших шалгуурыг сонгоод Оруулах утга N = 4 болгож, цайг 4 удаа хутгаад зогсох давталттай алгоритмын блок схем эсвэл үгэн дарааллыг угсарна уу.',
    hint: 'Оруулах (N = 4) → ◇ Жиших нөхцөл → ▭ Давтах үйлдэл → ↺ Буцаж жиших.',
    requiredScenarioId: 'tea-count',
    requiredTargetCount: 4,
    requiredBlocks: ['input', 'condition', 'action', 'loop-back'],
  },
  {
    id: 'lp-2',
    title: 'Бодлого 2 · Уусалт 100%',
    prompt:
      '«Уусалтаар жиших» шалгуурыг сонгон Оруулах утга N = 5 удаа хутгах утга өгөөд, уусалт 100% хүртэл давтагдах блок дарааллыг угсарч гүйцэтгээрэй.',
    hint: 'Оруулах (N = 5) → ◇ Жиших нөхцөл → ▭ Амталж хутгах → ↺ Буцаж жиших.',
    requiredScenarioId: 'tea-dissolve',
    requiredTargetCount: 5,
    requiredBlocks: ['input', 'condition', 'action', 'loop-back'],
  },
  {
    id: 'lp-3',
    title: 'Бодлого 3 · 3 цэцэг услах',
    prompt:
      '«Цэцэг услах» шалгуурыг сонгож Оруулах утга N = 3 оруулан, 3 цэцгийг ээлжлэн услаад зогсох давталтын блок схем эсвэл үгэн алхмыг угсарна уу.',
    hint: 'Оруулах (N = 3) → ◇ Жиших нөхцөл → ▭ Ус хийх үйлдэл → ↺ Буцаж жиших.',
    requiredScenarioId: 'water',
    requiredTargetCount: 3,
    requiredBlocks: ['input', 'condition', 'action', 'loop-back'],
  },
  {
    id: 'lp-4',
    title: 'Бодлого 4 · 250 мл аяга дүүргэх',
    prompt:
      '«Аяганы хэмжээгээр» шалгуурыг сонгоод, нэг давталтад 50 мл ус нэмэх замаар 250 мл аягыг бүрэн дүүргэхийн тулд Оруулах утга N = 5 болгож давталтын дарааллыг угсарна уу.',
    hint: '250 ÷ 50 = 5 тул N = 5. Оруулах → ◇ Жиших нөхцөл → ▭ Ус нэмэх/хутгах → ↺ Буцаж жиших.',
    requiredScenarioId: 'tea-volume',
    requiredTargetCount: 5,
    requiredBlocks: ['input', 'condition', 'action', 'loop-back'],
  },
  {
    id: 'lp-5',
    title: 'Бодлого 5 · 4 шат өгсөх',
    prompt:
      '«Шат өгсөх» шалгуурыг сонгон Оруулах утга N = 4 оруулаад, 4 шат өгссөний дараа оргилд хүрч зогсох давталтын блок дарааллыг угсарч шалгаарай.',
    hint: 'Оруулах (N = 4) → ◇ Жиших нөхцөл → ▭ Шат алхах үйлдэл → ↺ Буцаж жиших.',
    requiredScenarioId: 'steps',
    requiredTargetCount: 4,
    requiredBlocks: ['input', 'condition', 'action', 'loop-back'],
  },
];
