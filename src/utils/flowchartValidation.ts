import type {
  AssembledFlowBlock,
  BranchingForm,
  FlowBlockKind,
  LessonTopic,
} from '../types/algorithm';

export function validateAssembledOrder(
  blocks: AssembledFlowBlock[],
  requiredBlocks: FlowBlockKind[],
  topic: LessonTopic,
  branchingForm?: BranchingForm,
): string | null {
  if (blocks.length === 0) {
    return 'Эхлээд доорх сангаас блок схем эсвэл үгэн алхмуудыг нэмж угсарна уу';
  }

  for (const req of requiredBlocks) {
    if (!blocks.some((b) => b.kind === req)) {
      if (req === 'input') return '«▱ Оруулах» блокийг нэмнэ үү';
      if (req === 'condition') return '«◇ Нөхцөл шалгах» блокийг нэмнэ үү';
      if (req === 'branch-true') return '«Тийм» салааны үйлдлийг нэмнэ үү';
      if (req === 'branch-false') return '«Үгүй» салааны үйлдлийг нэмнэ үү';
      if (req === 'action') {
        return topic === 'linear'
          ? 'роботыг хөдөлгөх үйлдлийн блок (Урагш, Эргэх) нэмнэ үү'
          : 'давтах үйлдлийн блокийг нэмнэ үү';
      }
      if (req === 'loop-back') return '«↺ Буцаж жиших» блокийг нэмнэ үү';
      if (req === 'output') return '«▱ Хэвлэх / Үр дүн» блокийг нэмнэ үү';
    }
  }

  const inputIndices = blocks
    .map((b, i) => (b.kind === 'input' ? i : -1))
    .filter((i) => i !== -1);
  if (inputIndices.length > 1) {
    return '«▱ Оруулах» блокийг алгоритмын эхэнд нэг удаа оруулна уу';
  }

  const outputIndices = blocks
    .map((b, i) => (b.kind === 'output' ? i : -1))
    .filter((i) => i !== -1);
  if (outputIndices.length > 1) {
    return '«▱ Хэвлэх / Үр дүн» блокийг алгоритмын төгсгөлд нэг удаа оруулна уу';
  }
  if (outputIndices.length === 1 && outputIndices[0] !== blocks.length - 1) {
    return '«▱ Хэвлэх / Үр дүн» блок нь бүх үйлдлийн хамгийн сүүлд орсон байх ёстой';
  }

  if (topic === 'linear') {
    if (inputIndices.length === 1 && inputIndices[0] !== 0) {
      return '«▱ Оруулах» блок нь хөдөлгөөний үйлдлүүдийн өмнө хамгийн эхэнд орсон байх ёстой';
    }
    return null;
  }

  if (topic === 'branching') {
    if (
      branchingForm === 'incomplete' &&
      blocks.some((b) => b.kind === 'branch-false')
    ) {
      return 'Гүйцэт бус салаалалтад «Үгүй» салааны үйлдэл байх ёсгүй — устгаад дахин шалгана уу';
    }

    const condIndices = blocks
      .map((b, i) => (b.kind === 'condition' ? i : -1))
      .filter((i) => i !== -1);
    if (condIndices.length > 1) {
      return '«◇ Нөхцөл шалгах» блокийг нэг удаа оруулна уу';
    }

    if (inputIndices.length === 1 && inputIndices[0] !== 0) {
      return '«▱ Оруулах» блок нь нөхцөл шалгахаас өмнө хамгийн эхэнд орсон байх ёстой';
    }

    const condIdx = condIndices[0] ?? -1;
    if (condIdx !== -1) {
      const hasBranchBeforeCond = blocks.some(
        (b, i) =>
          i < condIdx &&
          (b.kind === 'branch-true' ||
            b.kind === 'branch-false' ||
            b.kind === 'action'),
      );
      if (hasBranchBeforeCond) {
        return 'салааны үйлдлүүд нь «◇ Нөхцөл» блокийн дараа орсон байх ёстой';
      }
    }

    return null;
  }

  // Loop topic
  const condIndices = blocks
    .map((b, i) => (b.kind === 'condition' ? i : -1))
    .filter((i) => i !== -1);
  if (condIndices.length > 1) {
    return '«◇ Жиших нөхцөл» блокийг нэг удаа оруулна уу';
  }

  const loopBackIndices = blocks
    .map((b, i) => (b.kind === 'loop-back' ? i : -1))
    .filter((i) => i !== -1);
  if (loopBackIndices.length > 1) {
    return '«↺ Буцаж жиших» блокийг давталтын төгсгөлд нэг удаа оруулна уу';
  }

  if (inputIndices.length === 1 && inputIndices[0] !== 0) {
    return '«▱ Оруулах» блок нь жиших нөхцөлөөс өмнө хамгийн эхэнд орсон байх ёстой';
  }

  const condIdx = condIndices[0] ?? -1;
  const loopBackIdx = loopBackIndices[0] ?? -1;
  const actionIndices = blocks
    .map((b, i) => (b.kind === 'action' ? i : -1))
    .filter((i) => i !== -1);

  if (condIdx !== -1 && actionIndices.some((ai) => ai < condIdx)) {
    return 'давтах үйлдэл нь «◇ Жиших нөхцөл»-ийн дараа орсон байх ёстой';
  }
  if (loopBackIdx !== -1 && condIdx !== -1 && loopBackIdx < condIdx) {
    return '«↺ Буцаж жиших» блок нь жиших нөхцөл ба үйлдлийн дараа орсон байх ёстой';
  }
  if (loopBackIdx !== -1 && actionIndices.length === 0) {
    return 'давтах үйлдлийн блокийг «↺ Буцаж жиших»-ийн өмнө нэмнэ үү';
  }
  if (loopBackIdx !== -1 && actionIndices.some((ai) => ai > loopBackIdx)) {
    return 'давтах үйлдлүүд нь «↺ Буцаж жиших» блокийн өмнө орсон байх ёстой';
  }

  return null;
}

export function isBuilderInputMatch(actual: string, expected?: string): boolean {
  const cleanExpected = (expected ?? '').trim();
  if (!cleanExpected) return true;
  const cleanActual = actual.trim();
  if (!cleanActual) return false;
  if (cleanActual === cleanExpected) return true;
  const expectedNum = Number(cleanExpected);
  const actualNum = Number(cleanActual);
  if (Number.isFinite(expectedNum) && Number.isFinite(actualNum)) {
    return actualNum === expectedNum;
  }
  return false;
}
